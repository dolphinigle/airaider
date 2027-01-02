using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens.Start;

/// <summary>What is told over the fort on the first day (picture screens/start-8-opening-story): a woodcut and a few sentences.</summary>
internal static class OpeningBox
{
    private const float Wide = 1180, PictureWide = 1016;

    public static void Open(KitTools kit, OpenThings open, (Line Title, Line Says) story)
    {
        CarvedBox box = new(kit, Wide, new("carvings/dialogs/trumpets", (int)Mood.Everyday, 3), 26, 30);
        box.Inside.AddThemeConstantOverride("separation", 18);
        box.Inside.AddChild(new Words(kit, story.Title, TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true });
        box.Inside.AddChild(new PictureBox(kit, "start/opening", fills: true) { CustomMinimumSize = new(PictureWide, PictureWide * 809 / 1942) });
        box.Inside.AddChild(new Words(kit, story.Says, TextSize.Strong) { Align = HorizontalAlignment.Center, Wraps = true });
        WordButton opens = new(kit, Line.Of("start/open-the-gate"), open.CloseTop, Deed.Main, ButtonSize.Large) { SizeFlagsHorizontal = Control.SizeFlags.ShrinkCenter };
        box.Inside.AddChild(opens);
        open.Open(box, Layer.Dialog, opens);
    }
}
