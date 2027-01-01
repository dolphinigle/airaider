using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Toggles;

/// <summary>The goods column while the Toggles layer is open: only what bought toggles take, the one that is gone first at the top. Where they don't fit, a button opens the rest beside them; it never scrolls.</summary>
internal sealed partial class ToggleGoods(KitTools kit, Action<Key<Good>> lights) : Control
{
    private const float Highest = 36, Lowest = 27, Edge = 6, Column = GoodsBar.Wide - 2 * Edge;
    private Seq<GoodView> _goods = [];
    private bool _isOpen;

    public override void _Ready()
    {
        MouseFilter = MouseFilterEnum.Ignore;
        Resized += Fill;
    }

    public Key<Good>? Lit { private get; set { if (field != value) { field = value; Fill(); } } }

    public void Show(Seq<GoodView> goods)
    {
        if (_goods == goods) return;
        _goods = goods;
        Fill();
    }

    public override void _Draw()
    {
        float wide = Columns * (Column + Edge) + Edge;
        DrawRect(new(Size.X - wide, 0, wide, Size.Y), Colours.Shade);
    }

    private int InColumn => Math.Max(1, (int)((Size.Y - 2 * Edge) / Lowest));
    private bool IsTooLong => _goods.Count > InColumn;
    private int Columns => _isOpen && IsTooLong ? (_goods.Count + InColumn) / InColumn : 1;

    private void Fill()
    {
        foreach (Node old in GetChildren()) old.QueueFree();
        if (Size.Y <= 0) return;
        float high = IsTooLong ? Lowest : Math.Min(Highest, MathF.Floor((Size.Y - 2 * Edge) / Math.Max(1, _goods.Count)));
        int first = IsTooLong ? 1 : 0;
        if (IsTooLong) AddChild(new TinyButton(kit, _isOpen ? "minus" : "plus", _isOpen ? Line.Of("fort-page/goods/close-all") : Line.Of("fort-page/goods/open-all"), Open) { Position = new(Size.X - 40, 4) });
        foreach ((int at, GoodView good) in _goods.Take(Columns * InColumn - first).Index())
            AddChild(new GoodsRow(kit, good, () => lights(good.Good)) { IsLit = Lit == good.Good, Position = new(Size.X - ((at + first) / InColumn + 1) * (Column + Edge), Edge + (at + first) % InColumn * high), Size = new(Column, high) });
        QueueRedraw();
    }

    private void Open()
    {
        _isOpen = !_isOpen;
        Fill();
    }
}
