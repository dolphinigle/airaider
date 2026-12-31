using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>The frame of a page: it fills the screen under the top bar, with its title, its tabs and the way out.</summary>
public sealed partial class Page : MarginContainer
{
    private const int TopBar = 48, Around = 24;

    /// <param name="cameFrom">It was opened from another page: an arrow back to it. Otherwise a cross.</param>
    public Page(KitTools kit, Line title, bool cameFrom, Action closes, Tabs? tabs = null)
    {
        foreach ((string side, int size) in new[] { ("margin_left", Around), ("margin_right", Around), ("margin_top", TopBar + Around / 2), ("margin_bottom", Around) }) AddThemeConstantOverride(side, size);
        VBoxContainer down = new();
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
        Words name = new(kit, title, TextSize.Title, Weight.Heavy) { SizeFlagsHorizontal = SizeFlags.ExpandFill, GivesWay = true };
        // Back stands where one came from, at the left; the cross in the corner, as on every box.
        foreach (Control part in cameFrom ? new Control[] { leave, name } : [name, leave]) head.AddChild(part);
        sheet.Inside.AddThemeConstantOverride("separation", 18);
        sheet.Inside.AddChild(head);
        sheet.Inside.AddChild(Inside);
        down.AddChild(sheet);
    }

    public Control Inside { get; } = new VBoxContainer { SizeFlagsVertical = SizeFlags.ExpandFill };
}
