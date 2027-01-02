using Godot;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Where everything lies on the sheet of a building with tiles: they stand under the sum and the toggles, and below them its goods, or what else it has. It never scrolls: with more tiles and goods each gets smaller, and only past that the tiles have pages.</summary>
internal sealed class TilesPlan
{
    public const float SumHigh = 58, TogglesHigh = 84, FootHigh = 98, Gap = 10;
    private const float BetweenTiles = 7, BetweenGoods = 6, LeastGood = 52, MostGood = 80;
    private const int FewGoods = 8;
    /// <summary>Four in a row up to twelve tiles, then eight (point 2649); more only where there would be no room.</summary>
    private static readonly (int InARow, int Most)[] Rows = [(4, 12), (5, 15), (6, 18), (8, int.MaxValue), (10, int.MaxValue)];

    /// <summary>The wagons of the Embassy are many from the beginning, and what lies below them is what it is about.</summary>
    private static readonly (int InARow, int Most)[] Wagons = [(6, 18), (7, 28), (8, int.MaxValue), (10, int.MaxValue)];

    private readonly float _tileTop, _tile, _tileHigh;
    private readonly int _inARow, _goodsInARow;
    private readonly float _belowTop, _goodHigh, _goodWide;

    /// <param name="least">So much has to be left under the tiles.</param>
    /// <param name="flat">How high a tile is, of its width.</param>
    private TilesPlan(int tiles, bool hasToggles, Vector2 size, float foot, (int InARow, int Most)[] rows, float least, float flat)
    {
        Toggles = new(0, SumHigh, size.X, hasToggles ? TogglesHigh : 0);
        Foot = new(0, size.Y - foot, size.X, foot);
        _tileTop = Toggles.End.Y + Gap;
        float free = Foot.Position.Y - Gap - _tileTop;
        foreach ((int inARow, int most) in rows)
        {
            if (tiles > most) continue;
            (_inARow, _tile) = (inARow, (size.X - (inARow - 1) * BetweenTiles) / inARow);
            _tileHigh = _tile * flat;
            if (RowsOf(tiles) * (_tileHigh + BetweenTiles) + least <= free) break;
        }
        int fit = Math.Min(RowsOf(tiles), Math.Max(1, (int)((free - least) / (_tileHigh + BetweenTiles))));
        OnAPage = fit * _inARow;
        _belowTop = _tileTop + fit * (_tileHigh + BetweenTiles) + Gap - BetweenTiles;
    }

    private TilesPlan(int tiles, int goods, int goodsInARow, bool hasToggles, Vector2 size) : this(tiles, hasToggles, size, FootHigh, Rows, (goods + goodsInARow - 1) / goodsInARow * LeastGood + Gap, flat: 1)
    {
        _goodsInARow = goodsInARow;
        _goodHigh = Math.Min(MostGood, (Foot.Position.Y - Gap - _belowTop) / Math.Max(1, (goods + goodsInARow - 1) / goodsInARow));
        _goodWide = (size.X - (goodsInARow - 1) * BetweenGoods) / goodsInARow;
    }

    /// <param name="tiles">With those for sale.</param>
    public static TilesPlan WithGoods(int tiles, int goods, bool hasToggles, Vector2 size) => new(tiles, goods, goods <= FewGoods ? 2 : 3, hasToggles, size);

    /// <param name="below">So high is what has to lie under them.</param>
    /// <param name="flat">How high a wagon is, of its width.</param>
    public static TilesPlan OfWagons(int tiles, bool hasToggles, Vector2 size, float below, float flat) => new(tiles, hasToggles, size, 0, Wagons, below, flat);

    public Rect2 Toggles { get; }
    /// <summary>What the goods are made of; in its place the wishes for the good that is picked.</summary>
    public Rect2 Foot { get; }
    /// <summary>How many tiles are seen at once.</summary>
    public int OnAPage { get; }
    public int InARow => _inARow;
    public Rect2 Tiles => new(0, _tileTop, (_tile + BetweenTiles) * _inARow - BetweenTiles, _belowTop - _tileTop);
    /// <summary>From the tiles to the foot.</summary>
    public Rect2 Below => new(0, _belowTop, Foot.Size.X, Foot.Position.Y - _belowTop);

    public Rect2 Tile(int at) => new(at % _inARow * (_tile + BetweenTiles), at / _inARow * (_tileHigh + BetweenTiles), _tile, _tileHigh);

    /// <summary>Which place lies there, of those seen. None: a gap.</summary>
    public int? TileAt(Vector2 at)
    {
        (int column, int row) = ((int)MathF.Floor(at.X / (_tile + BetweenTiles)), (int)MathF.Floor(at.Y / (_tileHigh + BetweenTiles)));
        int place = row * _inARow + column;
        return column < 0 || row < 0 || column >= _inARow || place >= OnAPage || !Tile(place).HasPoint(at) ? null : place;
    }

    public Rect2 Good(int at) => new(at % _goodsInARow * (_goodWide + BetweenGoods), _belowTop + at / _goodsInARow * _goodHigh, _goodWide, _goodHigh - 3);

    private int RowsOf(int tiles) => (tiles + _inARow - 1) / _inARow;
}
