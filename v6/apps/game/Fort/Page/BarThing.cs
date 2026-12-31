using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page;

/// <summary>One thing on the top bar: its drawing with its number. It says what it is under the pointer and leads to its page.</summary>
internal sealed partial class BarThing : Pressable
{
    private readonly HBoxContainer _row = new() { MouseFilter = MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.Center };

    public BarThing(KitTools kit, Line name, Action goes, params Control[] parts) : base(kit, goes)
    {
        Tip = new(name);
        _row.AddThemeConstantOverride("separation", 5);
        _row.SetAnchorsPreset(LayoutPreset.FullRect);
        foreach (Control part in parts) _row.AddChild(part);
        AddChild(_row);
    }

    public override Vector2 _GetMinimumSize() => new(_row.GetCombinedMinimumSize().X, 0);

    public override void _Draw()
    {
        Rect2 around = new Rect2(Vector2.Zero, Size).GrowIndividual(7, -3, 7, -5);
        if (State is PressState.Under or PressState.Pressed) DrawRect(around, Colours.Ink with { A = State == PressState.Pressed ? .2f : .1f });
        DrawFocus(around.Grow(-4));
    }

    internal static Words Number(string text) => new(text, TextSize.Strong, Weight.Heavy);
    internal static Words Number(Amount amount) => Number(Numbers.Rounded(amount));
    /// <summary>Null: it stays as it is.</summary>
    internal static Words? Change(Amount change) => change.Hundredths == 0 ? null : new(Numbers.Change(change), TextSize.Small, Weight.Bold) { Ink = change < Amount.Zero ? Colours.Bad : Colours.Good };
}
