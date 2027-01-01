using Misfits.Core;

namespace Misfits.Records;

/// <summary>What the game writes down: so far only what it is written in, the goals and the awards of a year. Their rules come with 6.7.</summary>
public sealed class RecordsModule : Module
{
    public override void Add(Registry to)
    {
        to.Content<GoalFamily>("records/goal-families");
        to.Content<Goal>("records/goals");
        to.Content<Award>("records/awards");
        to.Condition<NotYet>((_, _, _) => false);
        ContentRules.Add(to);
    }
}
