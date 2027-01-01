using Misfits.Core;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>What the game writes down: everybody's memories, the week's report, the newspaper, the goals. It changes no number of the game.</summary>
public sealed class RecordsModule : Module
{
    /// <summary>When everything of the old week has happened.</summary>
    public static readonly Step CloseWeek = new("the week is written down", change =>
    {
        WhatTheyDid.CountYears(change);
        Awards.EndYear(change);
    });

    public override void Add(Registry to)
    {
        to.Content<GoalFamily>("records/goal-families");
        to.Content<Goal>("records/goals");
        to.Content<NewsKind>("records/news-kinds");
        to.Content<News>("records/news");
        to.Condition<NotYet>((_, _, _) => false);
        ContentRules.Add(to);
        AddMemories(to);
        AddYear(to);
    }

    private static void AddYear(Registry to)
    {
        to.Content<Award>("records/awards");
        to.Part(RecordState.ThisYear.Table);
        to.Part(RecordState.Awards.Table);
        to.Fact<YearOver>();
        YearSums.Add(to);
    }

    private static void AddMemories(Registry to)
    {
        to.Content<MemoryKind>("records/memories");
        to.Content<CloseOne>("records/close-ones");
        to.Numbers<RecordNumbers>("records/numbers");
        to.Language<About>();
        to.Says<AboutSkill>();
        to.Says<AboutWound>();
        to.Says<AboutGood>();
        to.Says<AboutAward>();
        to.Says<AboutEpithet>();
        to.Says<AboutYears>();
        to.Says<AboutWords>();
        to.Part(RecordState.History.Table);
        to.Part(RecordState.Firsts.Part);
        MemoryRules.Add(to);
        ComingAndGoing.Add(to);
        WhatTheyDid.Add(to);
        BetweenPeople.Add(to);
        // Not when they leave: the letter has the time of a week to be written. They may still stay.
        to.Hear<LeavingSet>((change, leaving) =>
        {
            if (leaving.By == Departure.Retired) change.WriteEpilogue(leaving.Unit, change.Now.ForALetter(leaving.Unit));
        });
    }
}
