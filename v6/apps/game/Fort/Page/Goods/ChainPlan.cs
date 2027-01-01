using Godot;
using Misfits.Core;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Goods;

/// <summary>A line of the chain through these points, from card to card.</summary>
internal sealed record ChainLine(ChainLink Link, Vector2[] Through);

/// <summary>
/// Where each card of a chain lies: the good in question in the middle, all it is made from in columns at its left, the raw goods farthest, what it is made
/// into at its right. A line that passes a column has a track of its own there, so none runs behind a card.
/// </summary>
internal sealed class ChainPlan
{
    public const float CentreHigh = 124;
    private const float Track = 18, CentreWide = 196, Lane = 48, WidestCard = 212, RowGap = 12, ColumnGap = 10, TallestCard = 74, LowestCard = 36, FrameEdge = 12, MostBetween = 26;
    private const int Deepest = 12;

    /// <summary>A card, or the track of one that is passed by.</summary>
    private sealed record Place(Key<Good> Good, bool IsTrack);

    private readonly Dictionary<Key<Good>, int> _level = [];
    private readonly Dictionary<(Place, int Column), Rect2> _at = [];
    private readonly List<ChainLine> _lines = [];
    private readonly Seq<ChainLink> _from;

    public ChainPlan(ChainView chain, Vector2 room)
    {
        _from = chain.From;
        Level(chain.Of, 0);
        int depth = _level.Values.Max();
        List<Place>[] columns = [.. Enumerable.Range(0, depth + 1).Select(_ => new List<Place>())];
        foreach ((Key<Good> good, int level) in _level.OrderBy(one => one.Key))
        {
            columns[level].Add(new(good, false));
            int nearest = _from.Where(link => link.From == good).Select(link => _level[link.To]).DefaultIfEmpty(level).Min();
            for (int passed = level - 1; passed > nearest; passed--) columns[passed].Add(new(good, true));
        }
        int into = chain.Into.Count, rows = into == 0 ? 0 : Math.Min(into, Math.Clamp(columns.Max(Cards), 3, 4)), intoColumns = into == 0 ? 0 : (into + rows - 1) / rows;
        float frame = intoColumns > 1 ? FrameEdge : 0;
        float card = columns.Skip(1).Select(column => (room.Y - (column.Count - Cards(column)) * Track) / Math.Max(1, Cards(column)) - RowGap).Append(rows == 0 ? TallestCard : (room.Y - 2 * frame) / rows - RowGap).Append(TallestCard).Min();
        card = MathF.Floor(Math.Max(LowestCard, card));
        High = columns.Skip(1).Select(column => HighOf(column, card)).Append(rows * (card + RowGap) + 2 * frame).Append(CentreHigh + 8).Max();

        float taken = CentreWide + Lane * (depth + (into > 0 ? 1 : 0)) + Math.Max(0, intoColumns - 1) * ColumnGap + 2 * frame;
        float wide = MathF.Floor(Math.Min(WidestCard, (room.X - taken) / Math.Max(1, depth + intoColumns)));
        float centre = (room.X - wide * (depth + intoColumns) - taken) / 2 + depth * (wide + Lane);
        CardSize = new(wide, card);
        Centre = new(centre, (High - CentreHigh) / 2, CentreWide, CentreHigh);
        _at[(new(chain.Of, false), 0)] = Centre;
        for (int level = 1; level <= depth; level++) Stack(columns[level], level, centre - level * (wide + Lane));
        foreach (ChainLink link in _from) _lines.Add(new(link, Through(link)));
        PlaceInto(chain, rows, frame, Centre.End.X + Lane);
    }

    public float High { get; }
    public Vector2 CardSize { get; }
    public Rect2 Centre { get; }
    /// <summary>Round what it is made into, where that takes more than one column.</summary>
    public Rect2? Frame { get; private set; }
    public IReadOnlyList<ChainLine> Lines => _lines;
    public List<(Key<Good> Good, Vector2 At)> All { get; } = [];

    private static int Cards(List<Place> column) => column.Count(place => !place.IsTrack);
    private static float HighOf(List<Place> column, float card) => Cards(column) * (card + RowGap) + (column.Count - Cards(column)) * Track;

    /// <summary>As far from the middle as its longest way.</summary>
    private void Level(Key<Good> good, int level)
    {
        if (_level.TryGetValue(good, out int known) && known >= level || level > Deepest) return;
        _level[good] = level;
        foreach (ChainLink link in _from.Where(link => link.To == good)) Level(link.From, level + 1);
    }

    /// <summary>A column, each card as near as can be to what it goes into.</summary>
    private void Stack(List<Place> column, int level, float x)
    {
        Place[] sorted = [.. column.OrderBy(Towards).ThenBy(place => place.Good)];
        float gap = Math.Min(MostBetween, (High - HighOf(column, CardSize.Y)) / column.Count), y = (High - HighOf(column, CardSize.Y) - gap * (column.Count - 1)) / 2 + RowGap / 2;
        foreach (Place place in sorted)
        {
            _at[(place, level)] = new(x, place.IsTrack ? y - RowGap / 2 : y, CardSize.X, place.IsTrack ? Track : CardSize.Y);
            if (!place.IsTrack) All.Add((place.Good, new Vector2(x, y).Round()));
            y += (place.IsTrack ? Track : CardSize.Y + RowGap) + gap;
        }

        float Towards(Place place)
        {
            float[] middles = [.. _from.Where(link => link.From == place.Good && _level[link.To] == level - 1).Select(link => Middle(new(link.To, false), level - 1)), .. _at.ContainsKey((new(place.Good, true), level - 1)) ? [Middle(new(place.Good, true), level - 1)] : Array.Empty<float>()];
            return middles.Length == 0 ? High / 2 : middles.Average();
        }
    }

    private float Middle(Place place, int column) => _at[(place, column)].GetCenter().Y;

    private Vector2[] Through(ChainLink link)
    {
        int from = _level[link.From], to = _level[link.To];
        Rect2 start = _at[(new(link.From, false), from)], end = _at[(new(link.To, false), to)];
        List<Vector2> points = [new(start.End.X, start.GetCenter().Y)];
        for (int passed = from - 1; passed > to; passed--)
        {
            Rect2 track = _at[(new(link.From, true), passed)];
            points.Add(new(track.Position.X, track.GetCenter().Y));
            points.Add(new(track.End.X, track.GetCenter().Y));
        }
        points.Add(new(end.Position.X, end.GetCenter().Y));
        return [.. points];
    }

    private void PlaceInto(ChainView chain, int rows, float frame, float x)
    {
        if (rows == 0) return;
        int count = chain.Into.Count, columns = (count + rows - 1) / rows;
        Vector2 start = new(Centre.End.X, High / 2);
        if (frame > 0)
        {
            Frame = new(x, (High - rows * (CardSize.Y + RowGap) + RowGap) / 2 - frame, columns * (CardSize.X + ColumnGap) - ColumnGap + 2 * frame, rows * (CardSize.Y + RowGap) - RowGap + 2 * frame);
            _lines.Add(new(chain.Into.FirstOrDefault(link => link.IsMissing) ?? chain.Into.FirstOrDefault(link => link.IsUsed) ?? chain.Into[0], [start, new(x, High / 2)]));
        }
        foreach ((int at, ChainLink link) in chain.Into.Index())
        {
            int inColumn = columns > 1 ? rows : count;
            Vector2 card = new(x + frame + at / rows * (CardSize.X + ColumnGap), High / 2 + (at % rows - (inColumn - 1) / 2f) * (CardSize.Y + RowGap) - CardSize.Y / 2);
            All.Add((link.To, card.Round()));
            if (frame == 0) _lines.Add(new(link, [start, new(card.X, card.Y + CardSize.Y / 2)]));
        }
    }
}
