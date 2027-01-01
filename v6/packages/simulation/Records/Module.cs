using Misfits.Core;

namespace Misfits.Records;

/// <summary>What the game writes down: so far only what it is written in, the goals, the awards of a year and the small news. Their rules come with 6.7.</summary>
public sealed class RecordsModule : Module
{
    public override void Add(Registry to)
    {
        to.Content<GoalFamily>("records/goal-families");
        to.Content<Goal>("records/goals");
        to.Content<Award>("records/awards");
        to.Content<NewsKind>("records/news-kinds");
        to.Content<News>("records/news");
        to.Condition<NotYet>((_, _, _) => false);
        ContentRules.Add(to);
    }
}
