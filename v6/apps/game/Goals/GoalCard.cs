using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>One open goal, whole, as it lies in the menu: as high as its steps need. Its flag puts it on the player's list.</summary>
internal sealed partial class GoalCard : Control
{
    private const float In = 14, Flag = 42;

    public GoalCard(KitTools kit, GoalView goal, GoalActions acts, Line listIsFull, float wide)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        float inside = wide - 2 * In;
        GoalHead head = new(kit, goal, inside, Flag + 8, isLarge: false) { Position = new(In, In) };
        GoalSteps steps = new(kit, goal, acts, inside, isLarge: false) { Position = new(In, In + head.Size.Y + 8) };
        AddChild(head);
        AddChild(steps);
        AddChild(FlagOf(kit, goal, acts, listIsFull, new(wide - In - Flag, In)));
        CustomMinimumSize = Size = new(wide, steps.Position.Y + steps.Size.Y + In);
    }

    /// <summary>Red while the goal is on the list.</summary>
    public static SmallButton FlagOf(KitTools kit, GoalView goal, GoalActions acts, Line listIsFull, Vector2 at) =>
        new(kit, "flag", goal.IsFollowed ? Line.Of("goals/take-off") : Line.Of("goals/put-on"), goal.IsFollowed ? Deed.Loss : Deed.Plain, () => { if (goal.Turns is { } turns) acts.Does(turns); })
        {
            WhyNot = goal.Turns is null ? [listIsFull] : [],
            Position = at,
            Size = new(Flag, Flag),
        };

    public override void _Draw() => Framed.Card(this, new(Vector2.Zero, Size), Colours.Card, Colours.Ink);
}
