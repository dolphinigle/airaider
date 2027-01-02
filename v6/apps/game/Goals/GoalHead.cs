using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>The top of a goal's card: its woodcut, its name, "Hard", and the line that says what it is about.</summary>
internal sealed partial class GoalHead : Control
{
    /// <param name="keeps">So much room at the right belongs to a button.</param>
    public GoalHead(KitTools kit, GoalView goal, float wide, float keeps, bool isLarge)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        (float pictureWide, float pictureHigh, float gap) = isLarge ? (196, 160, 26) : (104, 88, 12);
        float left = pictureWide + gap, room = wide - left - keeps;
        Words name = new(kit, goal.Name, isLarge ? TextSize.Title : TextSize.Plain, Weight.Heavy) { Wraps = true };
        float nameHigh = name.HighAt(room), y = nameHigh;
        Badge? hard = goal.IsHard ? new(kit, Line.Of("goals/hard")) : null;
        if (hard is not null) y += 32;
        // Under the button the line has the whole width.
        Words? about = goal.About is { } says ? new(kit, says, isLarge ? TextSize.Plain : TextSize.Small) { Wraps = true } : null;
        float aboutWide = y >= 44 || isLarge ? wide - left : room, aboutHigh = about?.HighAt(aboutWide) ?? 0;
        float high = Math.Max(pictureHigh, y + aboutHigh + 4), top = (high - y - aboutHigh) / 2;
        Lie(WoodcutOf(kit, goal.Key), new(0, (high - pictureHigh) / 2, pictureWide, pictureHigh));
        Lie(name, new(left, top, room, nameHigh));
        if (hard is not null) Lie(hard, new(new(left, top + nameHigh + 2), hard.GetCombinedMinimumSize()));
        if (about is not null) Lie(about, new(left, top + y, aboutWide, aboutHigh));
        CustomMinimumSize = Size = new(wide, high);
    }

    /// <summary>Printed on the paper it lies on. A goal without a drawing of its own yet shows the star.</summary>
    public static PictureBox WoodcutOf(KitTools kit, Key<Goal> goal) => new(kit, kit.Pictures.Has(GoalLook.WoodcutOf(goal)) ? GoalLook.WoodcutOf(goal) : GoalLook.Star) { Material = Woodcut.Ink };

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        AddChild(part);
    }
}
