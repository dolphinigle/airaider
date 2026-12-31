using Misfits.Core;
using Misfits.Work;

namespace Misfits.Week;

/// <summary>The quest, the week at home and the start of the next one, all at once. The screens play what it tells one after another.</summary>
public sealed record EndWeek : Command;

/// <summary>What was told before belongs to it, what is told after to the next.</summary>
public sealed record WeekEnded(int Week) : Fact;

/// <summary>All of it is dealt, and the player's turn begins.</summary>
public sealed record WeekBegan(int Week) : Fact;

/// <summary>Knows what comes after what when a week ends, and nothing else. No other module knows it.</summary>
public sealed class WeekModule : Module
{
    public override void Add(Registry to)
    {
        to.Fact<WeekEnded>();
        to.Fact<WeekBegan>();
        to.Command<EndWeek>(WhyNotEnd, (change, _) =>
        {
            foreach (Step step in Order.All(change.Now)) change.Step(step);
        }, throwsDice: true);
    }

    // The one thing it waits for (1121). Whatever else goes wrong, the week can end.
    private static Refusal? WhyNotEnd(Reading reading, EndWeek end) => reading.OverManpower() is var over && over > Amount.Zero ? Refusal.Because("week/too-many-at-work", ("over", over)) : null;
}
