using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>A small dark button over the stage that says in words what it does.</summary>
internal sealed partial class PaceButton : Pressable
{
    private const float High = 42, Beside = 14;
    private readonly Words _words;

    public PaceButton(KitTools kit, Line says, Action does) : base(kit, does)
    {
        AddChild(_words = new(kit, says, TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center });
        CustomMinimumSize = new(Words.WidthOf(_words.Text, TextSize.Plain, Weight.Bold) + 2 * Beside, High);
        // The space bar belongs to the whole page.
        FocusMode = FocusModeEnum.None;
        Resized += () => _words.Size = Size;
    }

    protected override string PressSound => "toggle";

    public bool IsLit
    {
        get;
        set
        {
            if (field == value) return;
            (field, _words.Ink) = (value, value ? Colours.Ink : Colours.OnDark);
            QueueRedraw();
        }
    }

    public override void _Draw()
    {
        StyleBoxFlat plate = new() { BgColor = IsLit ? Colours.Lit : Colours.Plate, BorderColor = IsLit ? Colours.Ink : Colours.Gilt, AntiAliasing = true };
        if (State == PressState.Under) plate.BgColor = plate.BgColor.Lightened(.16f);
        if (State == PressState.Pressed) plate.BgColor = plate.BgColor.Darkened(.16f);
        plate.SetBorderWidthAll(2);
        plate.SetCornerRadiusAll(10);
        DrawStyleBox(plate, new(Vector2.Zero, Size));
    }

    protected override void Changed() => QueueRedraw();
}
