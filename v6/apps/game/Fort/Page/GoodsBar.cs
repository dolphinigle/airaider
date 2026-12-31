using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page;

/// <summary>
/// The goods down the right edge (points 3706, 3711): a row a building with the stock of all it makes and the week's change; pressed, it opens its goods in
/// place. Goods that are out or short are always seen. It never scrolls: when all of it doesn't fit, the rows get lower.
/// </summary>
public sealed partial class GoodsBar(KitTools kit, Action<string> showsGood) : Screen<GoodsBarView>
{
    public const float Wide = 223;
    private const float Highest = 36, Buttons = 24, Edge = 6;
    private readonly HashSet<string> _open = [];

    public override void _Ready() => Resized += Fill;

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Shade);

    protected override void Lay(GoodsBarView? before) => Fill();

    private void Fill()
    {
        if (!HasView) return;
        foreach (Node old in GetChildren()) old.QueueFree();
        if (Size.Y <= 0) return;
        AddChild(new TinyButton(kit, "minus", Line.Of("fort-page/goods/close-all"), CloseAll) { Position = new(Size.X - 78, 4) });
        AddChild(new TinyButton(kit, "plus", Line.Of("fort-page/goods/open-all"), OpenAll) { Position = new(Size.X - 40, 4) });

        List<GoodsRow> rows = [];
        foreach (MakerView maker in View.Makers)
        {
            bool isOpen = _open.Contains(maker.Building);
            rows.Add(new(kit, maker, () => Turn(maker.Building)));
            // Closed, it still shows what is in trouble, the worst first.
            IEnumerable<GoodView> shown = isOpen ? maker.Goods : maker.Goods.Where(good => good.IsOut || good.IsShort).OrderBy(good => good.IsShort);
            rows.AddRange(shown.Select(good => new GoodsRow(kit, good, () => showsGood(good.Good))));
        }
        float high = Math.Min(Highest, MathF.Floor((Size.Y - Buttons - 2 * Edge) / Math.Max(1, rows.Count))), y = Buttons + Edge;
        foreach (GoodsRow row in rows)
        {
            (row.Position, row.Size) = (new(Edge, y), new(Size.X - 2 * Edge, high));
            AddChild(row);
            y += high;
        }
    }

    private void Turn(string building)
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
}

/// <summary>A building with all its goods together, or one good.</summary>
internal sealed partial class GoodsRow : Pressable
{
    private readonly PictureBox _icon;
    private readonly int _stock, _change;
    private readonly bool _isOut, _isShort, _isGood;

    public GoodsRow(KitTools kit, MakerView maker, Action does) : base(kit, does)
    {
        (_stock, _change) = (maker.Goods.Sum(good => good.Stock), maker.Goods.Sum(good => good.Change));
        AddChild(_icon = new(kit, "icons/buildings/" + maker.Building));
        Tip = new(maker.Name, Line.Of("fort-page/goods/press"));
    }

    public GoodsRow(KitTools kit, GoodView good, Action does) : base(kit, does)
    {
        (_stock, _change, _isOut, _isShort, _isGood) = (good.Stock, good.Change, good.IsOut, good.IsShort, true);
        AddChild(_icon = new(kit, "icons/goods/" + good.Good));
        Tip = new(good.Name, good.IsOut ? Line.Of("fort-page/goods/out") : good.IsShort ? Line.Of("fort-page/goods/short", ("stock", Amount.Of(good.Stock)), ("needed", Amount.Of(good.Needed))) : null);
        Resized += () => (_icon.Position, _icon.Size) = (new(22, 1), new(Size.Y - 2, Size.Y - 2));
    }

    public override void _Ready()
    {
        if (!_isGood) (_icon.Position, _icon.Size) = (Vector2.Zero, new(Size.Y, Size.Y));
    }

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colors.White with { A = .13f });
        if (!_isGood) DrawRect(new(0, 0, Size.X, 1), Colours.OnDark with { A = .2f });
        int size = (int)Math.Min(24, Size.Y - 9);
        Color ink = _isOut ? Colours.OutOnDark : _isShort ? Colours.ShortOnDark : Colours.OnDark;
        const float StockEnds = 124, ChangeStarts = 132;
        Write(Numbers.Rounded(Amount.Of(_stock)), StockEnds, size, ink, isRight: true);
        if (_change != 0)
        {
            Color way = _change > 0 ? Colours.GoodOnDark : Colours.BadOnDark;
            float middle = Size.Y / 2, up = _change > 0 ? -1 : 1;
            DrawColoredPolygon([new(ChangeStarts, middle - up * 4.5f), new(ChangeStarts + 11, middle - up * 4.5f), new(ChangeStarts + 5.5f, middle + up * 5)], way);
            Write(Numbers.Rounded(Amount.Of(Math.Abs(_change))), ChangeStarts + 15, size - 3, way, isRight: false);
        }
        if (_isOut) DrawOut(new(Size.X - 14, Size.Y / 2));
        else if (_isShort) DrawShort(new(Size.X - 14, Size.Y / 2));
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    private void Write(string text, float at, int size, Color ink, bool isRight)
    {
        Font font = Type.Of(Weight.Heavy);
        float x = isRight ? at - font.GetStringSize(text, fontSize: size).X : at;
        DrawString(font, new(x, (Size.Y - font.GetHeight(size)) / 2 + font.GetAscent(size)), text, fontSize: size, modulate: ink);
    }

    private void DrawOut(Vector2 middle)
    {
        DrawArc(middle, 8, 0, MathF.Tau, 32, Colours.OutOnDark, 3.4f, true);
        DrawLine(middle - new Vector2(5.5f, 5.5f), middle + new Vector2(5.5f, 5.5f), Colours.OutOnDark, 3.4f, true);
    }

    private void DrawShort(Vector2 middle)
    {
        DrawColoredPolygon([middle + new Vector2(0, -10), middle + new Vector2(11, 9), middle + new Vector2(-11, 9)], Colours.ShortOnDark);
        DrawLine(middle + new Vector2(0, -3.5f), middle + new Vector2(0, 2.5f), Colours.Plate with { A = 1 }, 2.8f, true);
        DrawCircle(middle + new Vector2(0, 5.8f), 1.6f, Colours.Plate with { A = 1 }, antialiased: true);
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
