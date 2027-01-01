using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>The line at the top right while a room was lifted or an empty place was pressed: the question, the way back, and the rare demolishing, which asks once more in red (points 2721, 2855).</summary>
internal sealed partial class BuildQuestion : PanelContainer
{
    /// <param name="icon">Of the building that was lifted, or a hammer.</param>
    /// <param name="demolishes">None: it can't be taken down.</param>
    public BuildQuestion(KitTools kit, string icon, Line asks, Line back, Action goesBack, Action? demolishes)
    {
        Ground(Colours.Gilt);
        HBoxContainer row = Row();
        row.AddChild(new Icon(kit, icon, null) { CustomMinimumSize = new(40, 40) });
        row.AddChild(Says(kit, asks));
        row.AddChild(new DarkButton(kit, back, goesBack) { IsLit = true });
        if (demolishes is not null) row.AddChild(new RoundButton(kit, "buttons/demolish", Line.Of("fort-page/build/demolish"), 42, demolishes) { SizeFlagsVertical = SizeFlags.ShrinkCenter });
    }

    /// <summary>Asked once more.</summary>
    public BuildQuestion(KitTools kit, Line asks, Action no, Action yes)
    {
        Ground(Colours.OutOnDark);
        HBoxContainer row = Row();
        row.AddChild(new Icon(kit, "buttons/demolish", null) { CustomMinimumSize = new(40, 40) });
        row.AddChild(Says(kit, asks));
        row.AddChild(new DarkButton(kit, Line.Of("fort-page/build/no"), no));
        row.AddChild(new DarkButton(kit, Line.Of("fort-page/build/demolish"), yes) { IsLoss = true });
    }

    private static Words Says(KitTools kit, Line asks) => new(kit, asks, TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, SizeFlagsHorizontal = SizeFlags.ExpandFill };

    private HBoxContainer Row()
    {
        HBoxContainer row = new();
        row.AddThemeConstantOverride("separation", 9);
        AddChild(row);
        return row;
    }

    private void Ground(Color rim)
    {
        StyleBoxFlat ground = new() { BgColor = Colours.Plate with { A = .94f }, BorderColor = rim, AntiAliasing = true, ContentMarginLeft = 10, ContentMarginRight = 10, ContentMarginTop = 6, ContentMarginBottom = 6 };
        ground.SetBorderWidthAll(2);
        ground.SetCornerRadiusAll(10);
        AddThemeStyleboxOverride("panel", ground);
    }
}
