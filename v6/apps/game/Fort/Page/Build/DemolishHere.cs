using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>While a room is dragged: let go here it is demolished, after one more question.</summary>
internal sealed partial class DemolishHere : PanelContainer
{
    private const int Apart = 9;

    public DemolishHere(KitTools kit)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.Center, MouseFilter = MouseFilterEnum.Ignore };
        row.AddThemeConstantOverride("separation", Apart);
        row.AddChild(new Icon(kit, "buttons/demolish", null) { CustomMinimumSize = new(44, 44) });
        row.AddChild(new Words(kit, Line.Of("fort-page/build/demolish-here"), TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark });
        AddChild(row);
        Ground();
    }

    /// <summary>What is dragged is over it.</summary>
    public bool IsUnder { get; set { if (field != value) { field = value; Ground(); } } }

    private void Ground() => Framed.PlateUnder(this, (IsUnder ? Colours.Bad : Colours.Plate) with { A = .94f }, Colours.OutOnDark, 16, 10);
}
