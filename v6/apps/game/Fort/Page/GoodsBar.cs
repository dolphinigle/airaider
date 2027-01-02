using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page;

/// <summary>
/// The goods down the right edge (points 3706, 3711): a row a building with the stock of all it makes and the week's change; pressed, it opens its goods in
/// place. Goods that are out or short are always seen. It never scrolls: when the lines don't fit, goods in trouble shrink to their pictures, and what is
/// opened stands in columns beside the bar.
/// </summary>
public sealed partial class GoodsBar(KitTools kit, Action<Key<Good>> showsGood) : Screen<GoodsBarView>
{
    public const float Wide = 223;
    private const float Highest = 36, Lowest = 27, Buttons = 24, Edge = 6, SignSide = 29, DarkBefore = 3, DarkWithin = 72;
    private readonly HashSet<Key<BuildingKind>> _open = [];

    public override void _Ready() => Resized += Fill;

    public override void _Draw() => Darken(this, Size.X - Wide, Size);

    /// <summary>The fort grows dark behind the numbers: from a little before the first column, and as dark as it gets before they begin (D-1103 point 4741).</summary>
    /// <param name="from">Where the first column begins.</param>
    internal static void Darken(CanvasItem on, float from, Vector2 size) => Dusk.FromLeft(on, new(from - DarkBefore, 0, size.X - from + DarkBefore, size.Y), DarkWithin);

    protected override void Lay(GoodsBarView? before) => Fill();

    private void Fill()
    {
        if (!HasView) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        if (Size.Y <= 0) return;
        AddChild(new TinyButton(kit, "minus", Line.Of("fort-page/goods/close-all"), CloseAll) { Position = new(Size.X - 78, 4) });
        AddChild(new TinyButton(kit, "plus", Line.Of("fort-page/goods/open-all"), OpenAll) { Position = new(Size.X - 40, 4) });
        float room = Size.Y - Buttons - 2 * Edge;
        int lines = View.Makers.Sum(maker => 1 + (_open.Contains(maker.Building) ? maker.Goods.Count : Troubled(maker).Count));
        if (lines * Lowest <= room) InPlace(Math.Min(Highest, MathF.Floor(room / Math.Max(1, lines))));
        else Shrunk(room);
    }

    private void InPlace(float high)
    {
        float y = Buttons + Edge;
        foreach (MakerView maker in View.Makers)
        {
            Put(new(kit, maker, () => Turn(maker.Building)), new(Edge, y));
            y += high;
            foreach (GoodView good in _open.Contains(maker.Building) ? maker.Goods : Troubled(maker))
            {
                Put(new(kit, good, () => showsGood(good.Good)), new(Edge, y));
                y += high;
            }
        }

        void Put(GoodsRow row, Vector2 at)
        {
            (row.Position, row.Size) = (at, new(Size.X - 2 * Edge, high));
            AddChild(row);
        }
    }

    private void Shrunk(float room)
    {
        int inALine = (int)((Size.X - 2 * Edge) / SignSide);
        int lines = View.Makers.Where(maker => !_open.Contains(maker.Building)).Sum(maker => LinesFor(Troubled(maker).Count));
        float high = Math.Min(Highest, MathF.Floor((room - lines * SignSide) / Math.Max(1, View.Makers.Count))), y = Buttons + Edge;
        foreach (MakerView maker in View.Makers)
        {
            AddChild(new GoodsRow(kit, maker, () => Turn(maker.Building)) { Position = new(Edge, y), Size = new(Size.X - 2 * Edge, high) });
            y += high;
            if (_open.Contains(maker.Building)) continue;
            Seq<GoodView> troubled = Troubled(maker);
            foreach ((int at, GoodView good) in troubled.Index())
                AddChild(new GoodSign(kit, good, () => showsGood(good.Good)) { Position = new(Edge + at % inALine * SignSide, y + at / inALine * SignSide), Size = new(SignSide, SignSide) });
            y += LinesFor(troubled.Count) * SignSide;
        }
        MakerView[] open = [.. View.Makers.Where(maker => _open.Contains(maker.Building))];
        if (open.Length > 0) AddChild(new Beside(kit, open, Size.Y, maker => Turn(maker), showsGood));

        int LinesFor(int goods) => (goods + inALine - 1) / inALine;
    }

    /// <summary>What is out, then what is short.</summary>
    private static Seq<GoodView> Troubled(MakerView maker) => maker.Goods.Where(good => good.IsOut || good.IsShort).OrderBy(good => good.IsShort).ToSeq();

    private void Turn(Key<BuildingKind> building)
    {
        if (!_open.Remove(building)) _open.Add(building);
        Fill();
    }

    private void CloseAll()
    {
        _open.Clear();
        Fill();
    }

    private void OpenAll()
    {
        _open.UnionWith(View.Makers.Select(maker => maker.Building));
        Fill();
    }

    /// <summary>The opened buildings with their goods, in columns to the left of the bar.</summary>
    private sealed partial class Beside : Control
    {
        private const float High = 32, Column = Wide - 2 * Edge;

        public Beside(KitTools kit, IReadOnlyList<MakerView> makers, float tall, Action<Key<BuildingKind>> turns, Action<Key<Good>> showsGood)
        {
            int inColumn = (int)((tall - 2 * Edge) / High);
            List<GoodsRow> rows = [];
            List<int> starts = [];
            foreach (MakerView maker in makers)
            {
                starts.Add(rows.Count);
                rows.Add(new(kit, maker, () => turns(maker.Building)));
                rows.AddRange(maker.Goods.Select(good => new GoodsRow(kit, good, () => showsGood(good.Good))));
            }
            int column = 0, line = 0;
            foreach ((int at, GoodsRow row) in rows.Index())
            {
                // A building begins a new column rather than being torn apart, if it fits into one.
                int own = starts.Contains(at) ? (starts.FirstOrDefault(start => start > at, rows.Count) - at) : 0;
                if (line >= inColumn || line > 0 && own > 0 && own <= inColumn && line + own > inColumn) (column, line) = (column + 1, 0);
                (row.Position, row.Size) = (new(Edge + column * (Column + Edge), Edge + line * High), new(Column, High));
                AddChild(row);
                line++;
            }
            Size = new((column + 1) * (Column + Edge) + Edge, column == 0 ? line * High + 2 * Edge : tall);
            Position = new(-Size.X - 4, 0);
        }

        public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Plate);
    }
}

/// <summary>A building with all its goods together, or one good.</summary>
internal sealed partial class GoodsRow : Pressable
{
    private readonly PictureBox _icon;
    private readonly Amount _stock, _change;
    private readonly bool _isOut, _isShort, _isGood;

    public GoodsRow(KitTools kit, MakerView maker, Action does) : base(kit, does)
    {
        (_stock, _change) = (maker.Goods.Aggregate(Amount.Zero, (all, good) => all + good.Stock), maker.Goods.Aggregate(Amount.Zero, (all, good) => all + good.Change));
        AddChild(_icon = new(kit, "icons/" + Signs.Of(maker.Building)));
        Tip = new(maker.Name, Line.Of("fort-page/goods/press"));
    }

    public GoodsRow(KitTools kit, GoodView good, Action does) : base(kit, does)
    {
        (_stock, _change, _isOut, _isShort, _isGood) = (good.Stock, good.Change, good.IsOut, good.IsShort, true);
        AddChild(_icon = new(kit, "icons/goods/" + good.Good));
        Tip = TipOf(good);
        Resized += Place;
    }

    /// <summary>It was pressed, and the page shows where it is used.</summary>
    public bool IsLit { private get; init; }

    public override void _Ready()
    {
        if (_isGood) Place();
        else (_icon.Position, _icon.Size) = (Vector2.Zero, new(Size.Y, Size.Y));
    }

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colors.White with { A = .13f });
        if (IsLit) DrawRect(new(Vector2.Zero, Size), Colours.Lit, false, 2.5f);
        if (!_isGood) DrawRect(new(0, 0, Size.X, 1), Colours.OnDark with { A = .2f });
        int size = (int)Math.Min(24, Size.Y - 9);
        Color ink = _isOut ? Colours.OutOnDark : _isShort ? Colours.ShortOnDark : Colours.OnDark;
        const float StockEnds = 124, ChangeStarts = 132;
        Write(Numbers.Rounded(_stock), StockEnds, size, ink, isRight: true);
        if (_change != Amount.Zero)
        {
            Color way = _change > Amount.Zero ? Colours.GoodOnDark : Colours.BadOnDark;
            float middle = Size.Y / 2, up = _change > Amount.Zero ? -1 : 1;
            Drawn.Of(up < 0 ? "up" : "down").Stamp(this, new(ChangeStarts - 1, middle - 7, 13, 14), way);
            Write(Numbers.Rounded(_change < Amount.Zero ? -_change : _change), ChangeStarts + 15, size - 3, way, isRight: false);
        }
        if (_isOut) Marks.Out(this, new(Size.X - 14, Size.Y / 2));
        else if (_isShort) Marks.Short(this, new(Size.X - 14, Size.Y / 2));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    private void Place() => (_icon.Position, _icon.Size) = (new(22, 1), new(Size.Y - 2, Size.Y - 2));

    private void Write(string text, float at, int size, Color ink, bool isRight)
    {
        Font font = Type.Of(Weight.Heavy);
        float x = isRight ? at - font.GetStringSize(text, fontSize: size).X : at;
        DrawString(font, new(x, (Size.Y - font.GetHeight(size)) / 2 + font.GetAscent(size)), text, fontSize: size, modulate: ink);
    }

    /// <summary>Its name, how much there is and what a week needs, and how long it lasts.</summary>
    internal static Tip TipOf(GoodView good) => new(good.Name, good switch
    {
        { IsOut: true } => Line.Of("fort-page/goods/out", ("needed", good.Needed)),
        { Made: var made } when made > Amount.Zero => Line.Of("fort-page/goods/stock-and-made", ("stock", good.Stock), ("made", made), ("needed", good.Needed)),
        _ => Line.Of("fort-page/goods/stock", ("stock", good.Stock), ("needed", good.Needed)),
    })
    {
        Rows = good.Weeks is { } weeks ? [new(Line.Of("fort-page/goods/lasts"), Amount.Of(weeks))] : [],
    };
}

/// <summary>A good in trouble when there is no room for its line: its picture with the mark, no box round it.</summary>
internal sealed partial class GoodSign : Pressable
{
    private readonly bool _isOut;
    private readonly PictureBox _icon;

    public GoodSign(KitTools kit, GoodView good, Action does) : base(kit, does)
    {
        (_isOut, Tip) = (good.IsOut, GoodsRow.TipOf(good));
        AddChild(_icon = new(kit, "icons/goods/" + good.Good) { ShowBehindParent = true });
        Resized += () => (_icon.Position, _icon.Size) = (Vector2.Zero, Size - new Vector2(3, 3));
    }

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colors.White with { A = .2f });
        Vector2 at = Size - new Vector2(8, 8);
        if (_isOut) Marks.Out(this, at, .72f);
        else Marks.Short(this, at, .72f);
        DrawFocus(new(Vector2.Zero, Size));
    }
}

/// <summary>The two marks of a good in trouble, the same everywhere: out, a red crossed circle; short, a yellow triangle.</summary>
internal static class Marks
{
    public static void Out(CanvasItem on, Vector2 middle, float size = 1)
    {
        Drawn.Of("out").Stamp(on, new(middle - new Vector2(10.5f, 10.5f) * size, 21 * size, 21 * size), Colours.OutOnDark);
    }

    public static void Short(CanvasItem on, Vector2 middle, float size = 1)
    {
        Drawn.Of("short").Stamp(on, new(middle - new Vector2(11.5f, 10.5f) * size, 23 * size, 21 * size), Colours.ShortOnDark);
    }
}

/// <summary>"Close all" and "Open all": a sign on a small plate.</summary>
internal sealed partial class TinyButton : Pressable
{
    private readonly Drawn _sign;

    public TinyButton(KitTools kit, string sign, Line name, Action does) : base(kit, does)
    {
        (_sign, Tip) = (Drawn.Of(sign), new(name));
        CustomMinimumSize = Size = new(32, 22);
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        DrawRect(box, Colors.White with { A = State == PressState.Rest ? .11f : .25f });
        _sign.Stamp(this, box.Grow(-4), Colours.OnDark);
        DrawFocus(box);
    }
}
