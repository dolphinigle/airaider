using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Items;

/// <summary>
/// What the item will do to whoever is picked: what there is to choose, and all that can come of it. Where chance decides, a light runs over it and stops on
/// what came.
/// </summary>
internal sealed partial class UsePlate : Control
{
    private const float Edge = 14, Gap = 8, HeadHigh = 34, WayHigh = 50;
    private readonly KitTools _kit;
    private readonly Action<UseWay> _chooses;
    private readonly List<MayTile> _tiles = [];
    private readonly Queue<Run> _runs = new();
    private Action? _whenOver;
    private double _since;
    private int _steps;

    /// <summary>One run of the light: over these, until it stops on that.</summary>
    private sealed record Run(Seq<MayTile> Over, MayTile Hit);

    public UsePlate(KitTools kit, Action<UseWay> chooses)
    {
        (_kit, _chooses, MouseFilter) = (kit, chooses, MouseFilterEnum.Ignore);
        SetProcess(false);
    }

    private bool IsEmpty { get; set { field = value; QueueRedraw(); } } = true;

    /// <summary>The sign and the name of what it is about, if it is about a skill or an attribute.</summary>
    public static (string Sign, Line Name)? SignOf(MayView may) => may switch
    {
        { Skill: { } skill } => (Signs.Of(skill), Line.Of($"units/skills/{skill}/name")),
        { Attribute: { } attribute } => (Signs.Of(attribute), Line.Of($"units/attributes/{attribute}/name")),
        _ => null,
    };

    /// <summary>Nobody is picked yet.</summary>
    public void Ask(Line says)
    {
        Clear();
        IsEmpty = true;
        Put(new Words(_kit, says, TextSize.Heading) { Align = HorizontalAlignment.Center, GivesWay = true }, new(Edge, 0, Size.X - 2 * Edge, Size.Y));
    }

    public void Show(Seq<UseWay> ways, UseWay way)
    {
        Clear();
        IsEmpty = false;
        float top = Edge;
        if (ways.Count > 1)
        {
            Head(Line.Of("inventory/which"), top);
            top += HeadHigh + LayWays(ways, way, top + HeadHigh) + Gap;
        }
        Seq<MayView> gains = way.May.Where(may => !may.IsLoss).ToSeq(), losses = way.May.Where(may => may.IsLoss).ToSeq();
        // One star up or down is one question; a skill learned and another forgotten are two.
        bool isEither = losses is [{ From: not null }];
        Rect2 below = new(Edge, top, Size.X - 2 * Edge, Size.Y - top - Edge);
        if (isEither || losses.Count == 0) Group(way.May, way.May.Count > 1 && ways.Count == 1 ? Line.Of("inventory/one-of") : null, below);
        else
        {
            float share = gains.Count > losses.Count * 2 ? .6f : .5f, high = (below.Size.Y - Gap) * share;
            Group(gains, Line.Of("inventory/one-of"), below with { Size = new(below.Size.X, high) });
            Group(losses, Line.Of("inventory/lost"), new(below.Position + new Vector2(0, high + Gap), below.Size.X, below.Size.Y - high - Gap));
        }
    }

    /// <summary>What a relic does now.</summary>
    public void Show(RelicCardView relic)
    {
        Clear();
        IsEmpty = false;
        float each = Math.Min(54, (Size.Y - 2 * Edge) / Math.Max(1, relic.Effects.Count)), top = (Size.Y - each * relic.Effects.Count) / 2;
        foreach ((int at, EffectView effect) in relic.Effects.Index())
        {
            Put(new Words(_kit, effect.Name, TextSize.Strong, Weight.Heavy) { GivesWay = true }, new(Edge + 60, top + at * each, 260, each));
            Put(new StarRow(effect.Star), new(Edge + 340, top + at * each + (each - 26) / 2, 150, 26));
        }
    }

    /// <summary>The light runs, and what came stays lit.</summary>
    public void Play(Seq<MayView> came, Action whenOver)
    {
        _whenOver = whenOver;
        foreach (MayTile hit in _tiles.Where(tile => came.Contains(tile.May)))
        {
            Seq<MayTile> over = _tiles.Where(tile => tile.Group == hit.Group).ToSeq();
            if (over.Count > 1) _runs.Enqueue(new(over, hit));
            else hit.Lit = Lit.Came;
        }
        (_since, _steps) = (0, 0);
        SetProcess(true);
    }

    /// <summary>To the end at once.</summary>
    public void Skip()
    {
        while (_runs.TryDequeue(out Run? run)) Stop(run);
        Over();
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (IsEmpty) Dashed.Draw(this, box, Colours.Low);
        else Framed.Card(this, box, Colours.Card with { A = .55f }, Colours.Low);
    }

    public override void _Process(double delta)
    {
        // From step to step it takes longer, until it stands.
        const int Steps = 15;
        const double First = .06, Slower = .0016, Stands = .45;
        _since += delta;
        if (!_runs.TryPeek(out Run? run))
        {
            if (_since > Stands) Over();
            return;
        }
        if (_since < First + Slower * _steps * _steps) return;
        _since = 0;
        if (_steps == Steps)
        {
            _steps = 0;
            Stop(_runs.Dequeue());
            return;
        }
        _steps++;
        int hit = run.Over.Index().First(one => one.Item == run.Hit).Index, lit = (hit + run.Over.Count * Steps - (Steps - _steps)) % run.Over.Count;
        foreach ((int at, MayTile tile) in run.Over.Index()) tile.Lit = at == lit ? Lit.Passing : Lit.Rest;
        _kit.Sound("toggle");
    }

    private static void Stop(Run run)
    {
        foreach (MayTile tile in run.Over) tile.Lit = tile == run.Hit ? Lit.Came : Lit.Gone;
    }

    private void Over()
    {
        SetProcess(false);
        Action? whenOver = _whenOver;
        _whenOver = null;
        whenOver?.Invoke();
    }

    private void Clear()
    {
        SetProcess(false);
        (_whenOver, _steps) = (null, 0);
        _runs.Clear();
        _tiles.Clear();
        foreach (Node old in GetChildren()) old.QueueFree();
    }

    /// <returns>How high they came out.</returns>
    private float LayWays(Seq<UseWay> ways, UseWay picked, float top)
    {
        const int InARow = 6;
        // A wound has a name, a skill its sign.
        int inARow = ways[0].Skill is null ? 2 : Math.Min(InARow, ways.Count), rows = (ways.Count + inARow - 1) / inARow;
        float wide = Math.Min((Size.X - 2 * Edge - (inARow - 1) * Gap) / inARow, ways[0].Skill is null ? 260 : 84), high = rows > 2 ? WayHigh - 10 : WayHigh;
        float left = (Size.X - inARow * (wide + Gap) + Gap) / 2;
        foreach ((int at, UseWay way) in ways.Index())
        {
            Toggle button = new(_kit, way.Skill is { } skill ? Signs.Of(skill) : null, way.Which!, () => _chooses(way)) { IsOn = way == picked, HasEdge = true, WhyNot = way.WhyNot is { } why ? [why] : [] };
            Put(button, new(left + at % inARow * (wide + Gap), top + at / inARow * (high + 4), wide, high));
        }
        return rows * (high + 4);
    }

    private void Head(Line says, float top) => Put(new Words(_kit, says, TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true }, new(Edge, top, Size.X - 2 * Edge, HeadHigh - 4));

    /// <summary>Tiles as large as they can be, so that all of them are in.</summary>
    private void Group(Seq<MayView> may, Line? head, Rect2 where)
    {
        if (may.Count == 0) return;
        if (head is not null)
        {
            Head(head, where.Position.Y);
            where = new(where.Position + new Vector2(0, HeadHigh), where.Size - new Vector2(0, HeadHigh));
        }
        bool isLarge = may.Count <= 2;
        int rows = 1;
        Vector2 each;
        do
        {
            int inARow = (may.Count + rows - 1) / rows;
            each = new(Math.Min((where.Size.X - (inARow - 1) * Gap) / inARow, isLarge ? may.Count == 1 ? where.Size.X : 240 : 92), Math.Min((where.Size.Y - (rows - 1) * Gap) / rows, isLarge ? 130 : 92));
        }
        while (each.X < each.Y * .8f && ++rows < 5);
        int columns = (may.Count + rows - 1) / rows, group = _tiles.Count;
        Vector2 from = where.Position + new Vector2((where.Size.X - columns * (each.X + Gap) + Gap) / 2, (where.Size.Y - rows * (each.Y + Gap) + Gap) / 2);
        foreach ((int at, MayView one) in may.Index())
        {
            MayTile tile = new(_kit, one, group, isAlone: may.Count == 1);
            _tiles.Add(tile);
            Put(tile, new(from + new Vector2(at % columns * (each.X + Gap), at / columns * (each.Y + Gap)), each));
        }
    }

    private void Put(Control part, Rect2 where)
    {
        part.CustomMinimumSize = Vector2.Zero;
        AddChild(part);
        (part.Position, part.Size) = (where.Position, where.Size);
    }

    private enum Lit { Rest, Passing, Came, Gone }

    /// <summary>One thing that can come of it.</summary>
    private sealed partial class MayTile : Control
    {
        private readonly KitTools _kit;
        private readonly Printing _print = new();
        private readonly bool _isAlone;
        private readonly Icon? _sign;

        public MayTile(KitTools kit, MayView may, int group, bool isAlone)
        {
            (_kit, May, Group, _isAlone, MouseFilter) = (kit, may, group, isAlone, MouseFilterEnum.Pass);
            if (SignOf(may) is (var sign, _)) AddChild(_sign = new(kit, sign, may.What) { CustomMinimumSize = Vector2.Zero });
            AddChild(_print);
            Resized += Lay;
        }

        public MayView May { get; }
        public int Group { get; }

        public Lit Lit
        {
            get;
            set
            {
                field = value;
                Modulate = value == Lit.Gone ? new(1, 1, 1, .35f) : Colors.White;
                QueueRedraw();
            }
        }

        public override void _Draw()
        {
            if (_isAlone && Lit == Lit.Rest) return;
            Framed.Card(this, new(Vector2.Zero, Size), Lit is Lit.Passing or Lit.Came ? Colours.PickedCard : Colours.Card, Lit switch { Lit.Came => May.IsLoss ? Colours.Bad : Colours.High, Lit.Passing => Colours.Picked, _ => Colours.Low });
        }

        private void Lay()
        {
            _print.Clear();
            Color ink = May.IsLoss ? Colours.Bad : Colours.High;
            if (_sign is null || May is { Skill: not null, From: null, To: null, IsLoss: false } && _isAlone)
            {
                if (_sign is not null) (_sign.Position, _sign.Size) = (new((Size.X - 64) / 2, 4), new(64, 64));
                _print.Text(_kit.Book.Say(May.What), new(4, _sign is null ? 0 : 66, Size.X - 8, _sign is null ? Size.Y : Size.Y - 66), 26, ink, align: HorizontalAlignment.Center);
                return;
            }
            bool isLarge = May.From is not null;
            // With many of them there is no room to read stars: the pointer tells.
            bool isTiny = Size.X < 74;
            float side = Math.Min(Size.X, Size.Y) * (isLarge ? .46f : isTiny ? .84f : .62f), foot = Size.Y - side - 8;
            (_sign.Position, _sign.Size) = (new((Size.X - side) / 2, 5), new(side, side));
            Rect2 below = new(4, side + 5, Size.X - 8, foot);
            if (May is { From: { } from, To: { } to } && _isAlone)
            {
                float half = (below.Size.X - 60) / 2;
                _print.Stars(new Rect2(below.Position, half, Math.Min(34, foot)), from);
                _print.Arrow(new(below.GetCenter().X - 18, below.Position.Y + 4, 36, 26), Colours.Faint);
                _print.Stars(new Rect2(below.Position.X + half + 60, below.Position.Y, half, Math.Min(34, foot)), to);
            }
            else if (!isTiny && May.To is { } star) _print.Stars(below.Grow(-3), star);
            else if (May.Attribute is not null) _print.Text(Numbers.PartOf(May.Chance), below, 18, ink, align: HorizontalAlignment.Center);
        }
    }
}
