using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A box with a tick and what it says.</summary>
internal sealed partial class Tick : Pressable
{
    private const float High = 46, Box = 30;
    private readonly bool _isOn;

    public Tick(KitTools kit, Line says, bool isOn, Action does) : base(kit, does)
    {
        _isOn = isOn;
        string words = kit.Book.Say(says);
        float wide = Words.WidthOf(words, TextSize.Small, Weight.Bold);
        CustomMinimumSize = new(wide + 42, High);
        AddChild(new Words(words, TextSize.Small, Weight.Bold) { Position = new(40, 0), Size = new(wide, High) });
    }

    protected override string PressSound => "toggle";

    public override void _Draw()
    {
        Rect2 box = new(2, (Size.Y - Box) / 2, Box, Box);
        DrawRect(box, State == PressState.Under ? Colours.PickedCard : Colours.Card);
        DrawRect(box, Colours.Ink, false, 2.5f);
        if (_isOn) Drawn.Of("tick").Stamp(this, box.Grow(-3), Colours.Good);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }
}
