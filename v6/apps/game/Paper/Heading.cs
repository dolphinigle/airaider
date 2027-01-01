using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Paper;

/// <summary>What stands over a column: a word between two lines of print.</summary>
internal sealed partial class Heading : Control
{
    public const float High = 56;

    public Heading(KitTools kit, Line says, float wide, TextSize letters = TextSize.Heading)
    {
        (Size, MouseFilter) = (new(wide, High), MouseFilterEnum.Ignore);
        AddChild(new Words(kit, says, letters, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(0, 2), Size = new(wide, High - 12) });
    }

    public override void _Draw() => PrintedRule.Double(this, 0, Size.X, High - 9);
}

/// <summary>Lines as a printer sets them.</summary>
internal static class PrintedRule
{
    /// <summary>A thick one and a thin one below it.</summary>
    public static void Double(CanvasItem on, float from, float to, float down)
    {
        on.DrawLine(new(from, down), new(to, down), Colours.Ink, 3);
        on.DrawLine(new(from, down + 5), new(to, down + 5), Colours.Ink, 1);
    }
}
