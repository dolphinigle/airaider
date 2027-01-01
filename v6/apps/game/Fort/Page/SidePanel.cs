using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page;

/// <summary>What the page tells about one building at its right side: its room as a picture with the way out, and rows under it.</summary>
internal abstract partial class SidePanel : PanelContainer
{
    private const int Edge = 14;
    private const float PictureHigh = 142;

    /// <param name="closes">What the cross on the picture says and does.</param>
    /// <param name="isOnPaper">Otherwise it lies dark over the fort.</param>
    protected SidePanel(KitTools kit, string picture, Line close, Action closes, bool isOnPaper = false)
    {
        StyleBoxFlat ground = new() { BgColor = Colours.Plate with { A = .94f }, BorderColor = Colours.Gilt, AntiAliasing = true, ContentMarginLeft = Edge, ContentMarginRight = Edge, ContentMarginTop = Edge, ContentMarginBottom = Edge };
        ground.SetBorderWidthAll(2);
        ground.SetCornerRadiusAll(11);
        AddThemeStyleboxOverride("panel", isOnPaper ? new StyleBoxEmpty { ContentMarginLeft = 22, ContentMarginRight = 24, ContentMarginTop = 20, ContentMarginBottom = 20 } : ground);
        Rows.AddThemeConstantOverride("separation", 9);
        AddChild(Rows);
        PictureBox room = new(kit, picture, fills: true) { CustomMinimumSize = new(0, PictureHigh) };
        RoundButton cross = new(kit, "buttons/clear", close, 40, closes);
        room.AddChild(cross);
        room.Resized += () => cross.Position = new(room.Size.X - 48, 8);
        Rows.AddChild(room);
    }

    protected VBoxContainer Rows { get; } = new();

    protected static HBoxContainer Row(params ReadOnlySpan<Control> parts)
    {
        HBoxContainer row = new();
        row.AddThemeConstantOverride("separation", 9);
        foreach (Control part in parts) row.AddChild(part);
        return row;
    }

    /// <summary>Takes the room that is left, so that what follows stands at the bottom.</summary>
    protected static Control Room() => new() { SizeFlagsVertical = SizeFlags.ExpandFill, MouseFilter = MouseFilterEnum.Ignore };
}
