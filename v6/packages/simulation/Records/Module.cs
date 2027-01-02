using Misfits.Core;
using Misfits.Epithets;
using Misfits.Fort;
using Misfits.Retirement;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Records;

/// <summary>What the game writes down: everybody's memories, the week's report, the newspaper, the goals. It changes no number of the game.</summary>
public sealed class RecordsModule : Module
{
    /// <summary>When everything of the old week has happened.</summary>
    public static readonly Step CloseWeek = new("the week is written down", change =>
    {
        Reports.Write(change);
        WhatTheyDid.CountYears(change);
        if (Awards.EndYear(change)) Clearing.Clear(change);
    }, ThrowsDice: true);

    /// <summary>When everything of the new week has come.</summary>
    public static readonly Step Print = new("the newspaper is printed", Printing.Print, ThrowsDice: true);

    /// <summary>Before anything of the week comes that opens another.</summary>
    public static readonly Step OpenLateGoals = new("goals' cards that waited open", Following.OpenWhatWaited);

    public override void Add(Registry to)
    {
        ContentRules.Add(to);
        AddMemories(to);
        AddYear(to);
        AddReport(to);
        AddPaper(to);
        AddGoals(to);
        // Whatever content waits for a fact: small news, comments, the steps of the goals.
        to.HearEvery((change, fact) =>
        {
            if (change.Now.Goals().Count != Counting.Yes) return;
            // For the report and the newspaper alone, which no preview shows.
            change.Unseen(seen => Hearing.Hear(seen, fact));
            Waiting.Hear(change, fact);
        });
    }

    private static void AddReport(Registry to)
    {
        to.Content<Comment>("records/comments");
        to.Condition<MadeTheGood>((reading, asked, cast) => cast.Told is GoodFirstMade made && WhatTheyDid.WhoMade(reading, made.Good).Any(one => one.Unit == cast.Who(asked.Who)));
        to.Part(RecordState.Heard.Part);
        to.Part(RecordState.Report.Part);
        to.Part(RecordState.Weeks.Table);
    }

    private static void AddPaper(Registry to)
    {
        to.Content<NewsKind>("records/news-kinds");
        to.Content<News>("records/news");
        to.Content<Engraving>("records/engravings");
        to.Part(RecordState.Papers.Table);
        to.Part(RecordState.NewsTold.Table);
        to.Part(RecordState.SaidOnYears.Table);
        to.Part(RecordState.Engraved.Table);
        to.Fact<PaperPrinted>();
        CommentsFromAi.Add(to);
        StoryFromAi.Add(to);
    }

    private static void AddGoals(Registry to)
    {
        to.Content<GoalFamily>("records/goal-families");
        to.Content<Goal>("records/goals");
        to.Condition<NotYet>((_, _, _) => false);
        HardSeasons.Add(to);
        to.Part(RecordState.Goals.Part);
        to.Part(RecordState.Steps.Table);
        to.Fact<StepDone>();
        to.Fact<GoalDone>();
        to.Fact<GoalOpened>();
        Following.Add(to);
        to.CloseUp(Waiting.Look);
        // The first who ever does a deed wins the fort something for it, like a goal.
        to.Hear<EpithetEarned>((change, earned) =>
        {
            if (earned.IsFirst && change.Now.Def(earned.Epithet).Wins is { } decoration) change.Win(decoration);
        });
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
