using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Goals;

/// <summary>One goal, whole, as it lies in the menu, with what it gives: as high as its steps need. An open one has its flag, which puts it on the player's list; a done one has the red seal.</summary>
internal sealed partial class GoalCard : Control
{
    private const float In = 14, Flag = 42, Seal = 58, Gap = 12;
    private static readonly Vector2 Gain = new(132, 166);

    private GoalCard(KitTools kit, GoalView goal, GoalActions acts, Control corner, Line? when, float wide)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        float inside = wide - 2 * In;
        GoalHead head = new(kit, goal, inside, corner.Size.X + 8, isLarge: false) { Position = new(In, In) };
        GoalSteps steps = new(kit, goal, acts, inside, isLarge: false) { Position = new(In, In + head.Size.Y + 8) };
        corner.Position = new(wide - In - corner.Size.X, In);
        foreach (Control part in new[] { head, steps, corner }) AddChild(part);
        float y = steps.Position.Y + steps.Size.Y + 10;
        LootCard[] gains = [.. GoalGains.Of(goal).Select(gain => new LootCard(kit, gain, Gain))];
        float from = (wide - gains.Length * (Gain.X + Gap) + Gap) / 2;
        foreach ((int at, LootCard card) in gains.Index())
        {
            card.Position = new(from + at * (Gain.X + Gap), y);
            AddChild(card);
        }
        y += Gain.Y + 8;
        if (when is not null)
        {
            AddChild(new Words(kit, when, TextSize.Small) { Align = HorizontalAlignment.Center, GivesWay = true, Ink = Colours.Faint, Position = new(In, y), Size = new(inside, 26) });
            y += 26;
        }
        CustomMinimumSize = Size = new(wide, y + 8);
    }

    public static GoalCard Open(KitTools kit, GoalView goal, GoalActions acts, Line listIsFull, float wide) => new(kit, goal, acts, FlagOf(kit, goal, acts, listIsFull, Vector2.Zero), when: null, wide);

    /// <param name="when">None: nobody remembers.</param>
    public static GoalCard Done(KitTools kit, GoalView goal, Line? when, float wide) => new(kit, goal, new(_ => { }, _ => { }, () => { }), new WaxSeal { Size = new(Seal, Seal) }, when, wide);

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
