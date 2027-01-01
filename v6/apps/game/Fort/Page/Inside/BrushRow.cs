using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A good the building makes: its stock, what a tile gives of it, and the week's change. Pressed, it is the brush for the tiles.</summary>
internal sealed partial class BrushRow : Pressable
{
    private const float From = 24;
    private readonly PictureBox _icon;
    private readonly List<PictureBox> _from = [];
    private BrushView? _view;
    private bool _hasWays, _isAuto;

    public BrushRow(KitTools kit, Action takes) : base(kit, takes)
    {
        AddChild(_icon = new(kit, "icons/goods/iron"));
        Resized += Place;
    }

    public bool IsPicked { get; set { if (field == value) return; field = value; QueueRedraw(); } }

    /// <param name="hasWays">There is another way to make it here: what this one takes stands beside it.</param>
    public void Show(BrushView view, bool hasWays, bool isAuto)
    {
        if ((_view, _hasWays, _isAuto) == (view, hasWays, isAuto)) return;
        (_view, _hasWays, _isAuto) = (view, hasWays, isAuto);
        _icon.Key = "icons/goods/" + view.Good.Good;
        foreach (PictureBox old in _from) old.QueueFree();
        _from.Clear();
        if (hasWays)
            foreach (Named<Stock.Good> good in view.From)
            {
                PictureBox one = new(Kit, "icons/goods/" + good.Key);
                _from.Add(one);
                AddChild(one);
            }
        Tip tip = GoodsRow.TipOf(view.Good);
        Tip = tip with { Rows = [new(Line.Of("fort-page/inside/a-full-tile"), view.AFullTile), .. view.From.Select(good => new TipRow(Line.Of("fort-page/inside/takes", ("good", good.Name)))), .. tip.Rows] };
        Place();
    }

    public override void _Draw()
    {
        if (_view is not { } view) return;
        Rect2 box = new(Vector2.Zero, Size);
        if (IsPicked || State is PressState.Under or PressState.Pressed) DrawRect(box, Colours.PickedCard with { A = IsPicked ? 1 : .7f });
        if (IsPicked) DrawRect(box.Grow(-1), Colours.Focus, false, 3);
        else DrawRect(new(0, Size.Y - 1, Size.X, 1.5f), Colours.Faint with { A = .35f });
        float left = _icon.Position.X + _icon.Size.X + 6, high = _hasWays ? Size.Y - From + 4 : Size.Y;
        int large = (int)Math.Min(32, high - 14);
        Color ink = view.Good.IsOut ? Colours.Bad : view.Good.IsShort ? Colours.Stamp : Colours.Ink;
        string stock = Numbers.Rounded(view.Good.Stock);
        Write(stock, left, large, ink, high);
        Write("+" + Numbers.Rounded(view.AFullTile), left + Wide(stock, large) + 6, Math.Max(15, large - 11), Colours.Faint, high, large);
        if (view.Good.Change != Amount.Zero)
        {
            bool isMore = view.Good.Change > Amount.Zero;
            int size = Math.Max(16, large - 7);
            string change = Numbers.Rounded(isMore ? view.Good.Change : -view.Good.Change);
            float from = Size.X - Wide(change, size) - 6, middle = high / 2, up = isMore ? 1 : -1;
            Color way = isMore ? Colours.Good : Colours.Bad;
            DrawColoredPolygon([new(from - 17, middle + up * 5), new(from - 4, middle + up * 5), new(from - 10.5f, middle - up * 6)], way);
            Write(change, from, size, way, high);
        }
        if (_isAuto && !view.Auto.May)
        {
            // Auto leaves it alone.
            Vector2 at = _icon.Position + _icon.Size - new Vector2(9, 9);
            DrawCircle(at, 11, Colours.Card, antialiased: true);
            DrawArc(at, 8, 0, MathF.Tau, 32, Colours.Bad, 3.4f, true);
            DrawLine(at - new Vector2(5, 5), at + new Vector2(5, 5), Colours.Bad, 3.4f, true);
        }
        DrawFocus(box.Grow(-5));

        static float Wide(string text, int size) => Type.Of(Weight.Heavy).GetStringSize(text, fontSize: size).X;
        void Write(string text, float at, int size, Color with, float within, int? line = null)
        {
            Font font = Type.Of(Weight.Heavy);
            int of = line ?? size;
            DrawString(font, new(at, (within - font.GetHeight(of)) / 2 + font.GetAscent(of)), text, fontSize: size, modulate: with);
        }
    }

    private void Place()
    {
        float side = Math.Min(Size.Y - 6, 64);
        (_icon.Position, _icon.Size) = (new(3, (Size.Y - side) / 2), new(side, side));
        foreach ((int at, PictureBox one) in _from.Index()) (one.Position, one.Size) = (new(side + 10 + at * (From + 2), Size.Y - From - 1), new(From, From));
        QueueRedraw();
    }
}
