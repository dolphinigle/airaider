using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>The frame of a page: it fills the screen under the top bar, a sheet before the oak gallery, with its title, its tabs and the way out.</summary>
public sealed partial class Page : Control
{
    private const int TopBar = 48, Around = 24;

    /// <param name="cameFrom">It was opened from another page: an arrow back to it. Otherwise a cross.</param>
    public Page(KitTools kit, Line title, bool cameFrom, Action closes, Tabs? tabs = null)
    {
        PictureBox ground = new(kit, "paper/gallery", fills: true);
        ground.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        ground.OffsetTop = TopBar;
        AddChild(ground);
        VBoxContainer down = new();
        down.SetAnchorsAndOffsetsPreset(LayoutPreset.FullRect);
        (down.OffsetLeft, down.OffsetTop, down.OffsetRight, down.OffsetBottom) = (Around, TopBar + Around / 2, -Around, -Around);
        down.AddThemeConstantOverride("separation", -2); // the open tab runs into the sheet
        AddChild(down);
        if (tabs is not null)
        {
            tabs.ZIndex = 1; // over the sheet's edge
            down.AddChild(tabs);
        }

        Sheet sheet = new(SheetKind.Sheet) { SizeFlagsVertical = SizeFlags.ExpandFill };
        HBoxContainer head = new();
        head.AddThemeConstantOverride("separation", 18);
        SignButton leave = new(kit, cameFrom ? "arrow" : "cross", Line.Of(cameFrom ? "kit/back" : "kit/close"), closes);
        Words name = new(kit, title, TextSize.Title, Weight.Heavy) { IsSign = true, SizeFlagsHorizontal = SizeFlags.ExpandFill, GivesWay = true };
        // Back stands where one came from, at the left; the cross in the corner, as on every box.
        foreach (Control part in cameFrom ? new Control[] { leave, name } : [name, leave]) head.AddChild(part);
        sheet.Inside.AddThemeConstantOverride("separation", 18);
        sheet.Inside.AddChild(head);
        sheet.Inside.AddChild(Inside);
        down.AddChild(sheet);
    }

    public Control Inside { get; } = new VBoxContainer { SizeFlagsVertical = SizeFlags.ExpandFill };
}
