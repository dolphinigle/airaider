using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>One word that marks a row or card: "Autosave".</summary>
public sealed partial class Badge : PanelContainer
{
    public Badge(KitTools kit, Line says)
    {
        StyleBoxFlat look = Sheet.LookOf(SheetKind.Plate);
        look.BgColor = Colours.Faint;
        look.SetBorderWidthAll(0);
        (look.ContentMarginTop, look.ContentMarginBottom, look.ContentMarginLeft, look.ContentMarginRight) = (3, 3, 12, 12);
        AddThemeStyleboxOverride("panel", look);
        SizeFlagsVertical = SizeFlags.ShrinkCenter;
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(new Words(kit, says, TextSize.Small, Weight.Bold) { Ink = Colours.Card });
    }
}
