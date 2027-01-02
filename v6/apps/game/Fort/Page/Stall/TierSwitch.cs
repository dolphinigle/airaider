using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page.Stall;

/// <summary>Whether "Add all" takes what is short of this tier, and what its goods cost of their worth (point 2856).</summary>
internal sealed partial class TierSwitch : Pressable
{
    private const float High = 72, Banner = 27, Track = 50, TrackHigh = 27, Knob = 21;
    private const int Letters = 18;
    private readonly ShelfView _shelf;
    private readonly string _price;
    private readonly bool _isOn;

    public TierSwitch(KitTools kit, ShelfView shelf, bool isOn, Action does) : base(kit, does)
    {
        (_shelf, _isOn, _price) = (shelf, isOn, kit.Book.Say(Line.Of("market/times-price", ("times", Times(shelf)))));
        CustomMinimumSize = Size = new(Math.Max(Banner + Track + 20, Type.Of(Weight.Bold).GetStringSize(_price, fontSize: Letters).X + 14), High);
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
        Tip = new(isOn ? Line.Of("market/takes-tier", ("tier", Amount.Of(shelf.Tier))) : Line.Of("market/leaves-tier", ("tier", Amount.Of(shelf.Tier))));
        AddChild(new TierBanner(shelf.Tier, Banner) { Position = new((Size.X - Banner - Track - 5) / 2, 1), Modulate = isOn ? Colors.White : Colors.White with { A = .7f } });
    }

    protected override string PressSound => "toggle";

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Color tier = Colours.Tier(_shelf.Tier);
        Framed.Plate(this, box, State is PressState.Under or PressState.Pressed ? Colours.PickedCard : _isOn ? Colours.Card : Colours.Card with { A = .45f }, _isOn ? tier : Colours.TabLine);
        float left = (Size.X - Banner - Track - 5) / 2 + Banner + 5, top = 9;
        Drawn.Of("switch").Print(this, new(left, top, Track, TrackHigh), _isOn ? new(tier, Colours.Ink, default) : Colours.Rest with { Ground = Colours.Sunk });
        float side = (TrackHigh - Knob) / 2;
        Drawn.Of("knob").Print(this, new(_isOn ? left + Track - side - Knob : left + side, top + side, Knob, Knob), Colours.Rest);
        DrawString(Type.Of(Weight.Bold), new(0, High - 12), _price, HorizontalAlignment.Center, Size.X, Letters, _isOn ? Colours.Ink : Colours.Faint);
        DrawFocus(box);
    }

    private static Amount Times(ShelfView shelf) => new(shelf.Times.Parts * Amount.Of(1).Hundredths / Share.Whole);
}

/// <summary>Opens a tier's shelf: what one of its goods costs, and how many of them are out and short.</summary>
internal sealed partial class ShelfTab : Pressable
{
    public const float High = 70;
    private const float Banner = 34, Coin = 30, Gap = 8, Sign = 24;
    private const int Letters = 26, Small = 21;
    private readonly ShelfView _shelf;
    private readonly string _price;
    private readonly int _out, _short;
    private readonly bool _isOpen;
    private readonly TierBanner _banner;
    private readonly Icon _coin;

    public ShelfTab(KitTools kit, ShelfView shelf, bool isOpen, Action does) : base(kit, does)
    {
        (_shelf, _isOpen, _price, _out, _short) = (shelf, isOpen, Numbers.Rounded(shelf.PriceOfOne), shelf.Wares.Count(ware => ware.Good.IsOut), shelf.Wares.Count(ware => ware.Good.IsShort));
        Tip = new(Line.Of("fort-page/goods/tier", ("tier", Amount.Of(shelf.Tier))));
        AddChild(_banner = new(shelf.Tier, Banner));
        AddChild(_coin = new(kit, Signs.Numbers + "gold", null) { CustomMinimumSize = Vector2.Zero, Size = new(Coin, Coin) });
    }

    // Whoever is given a size before they are on the screen isn't told of it.
    public override void _Ready()
    {
        float x = (Size.X - Wide()) / 2;
        _banner.Position = new(x, (High - _banner.Size.Y) / 2);
        _coin.Position = new(x + Banner + Gap, (High - Coin) / 2);
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        Framed.Card(this, box, _isOpen ? Colours.Card.Lightened(.5f) : State is PressState.Under or PressState.Pressed ? Colours.PickedCard : Colours.Card with { A = .35f }, Colours.Tier(_shelf.Tier));
        if (_isOpen) DrawRect(new(14, High - 9, Size.X - 28, 4), Colours.Tier(_shelf.Tier));
        float x = (Size.X - Wide()) / 2 + Banner + Gap + Coin + 4;
        Font font = Type.Of(Weight.Heavy);
        DrawString(font, new(x, High / 2 + Letters * .36f), _price, fontSize: Letters, modulate: Colours.Ink);
        x += font.GetStringSize(_price, fontSize: Letters).X + Gap;
        if (_out > 0) x = Count(x, _out, Colours.Bad, OnPaper.Out);
        if (_short > 0) Count(x, _short, Colours.Low, OnPaper.Short);
        DrawFocus(box.Grow(-5));
    }

    private float Count(float x, int many, Color ink, Action<CanvasItem, Vector2> sign)
    {
        Font font = Type.Of(Weight.Heavy);
        sign(this, new(x + Sign / 2, High / 2));
        DrawString(font, new(x + Sign + 3, High / 2 + Small * .36f), $"{many}", fontSize: Small, modulate: ink);
        return x + WidthOf(many);
    }

    private float Wide() => Banner + Gap + Coin + 4 + Type.Of(Weight.Heavy).GetStringSize(_price, fontSize: Letters).X + (_out > 0 ? Gap + WidthOf(_out) : 0) + (_short > 0 ? Gap + WidthOf(_short) : 0);

    private static float WidthOf(int many) => Sign + 3 + Type.Of(Weight.Heavy).GetStringSize($"{many}", fontSize: Small).X + Gap;
}
