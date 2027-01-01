using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>What people say in one week's paper, and in the report it comes with.</summary>
public sealed record SaidInPaper(int Week) : Whom;

/// <summary>One who speaks. Of these, what is there says of what.</summary>
/// <param name="Field">Of the answer.</param>
public sealed record ToSay(string Field, Id<Unit> By, Described Who)
{
    /// <summary>They have a written line for it, and it says what it is about.</summary>
    public Key<Moment>? Moment { get; init; }
    public Described? About { get; init; }
    public SmallNews? News { get; init; }
    /// <summary>They won it.</summary>
    public AwardGiven? Award { get; init; }
    /// <summary>The year that is over.</summary>
    public int? Year { get; init; }
}

/// <summary>Somebody on the year, in the AI's words alone: nothing is written for it, so without them nobody speaks there.</summary>
public sealed record YearRemark(Id<Unit> By, string Says, Key<Noise>? Sounds)
{
    /// <summary>None: on the year as a whole.</summary>
    public Key<Award>? For { get; init; }
}

internal sealed record YearRemarks(Seq<YearRemark> All);

/// <summary>All of a week in one request. The front's comment on an event is not here: it comes with that event's own.</summary>
public sealed record CommentsDealt(Seq<ToSay> All, Seq<Key<Noise>> HowSaid, int Longest) : Dealt
{
    public override AskSwitch Switch => AskSwitch.WhatPeopleSay;
    public override bool IsKeptByAsker => true;

    public override IEnumerable<Field> Form() => All.SelectMany(one => SpokenWords.Form(one.Field, one.Who, Longest, HowSaid));
}

internal static class CommentsFromAi
{
    private const string OnTheYear = "year";

    public static void Add(Registry to)
    {
        to.Whom<SaidInPaper>();
        to.Says<CommentsDealt>();
        to.Hear<Answered>((change, answered) =>
        {
            if (change.Now.RequestOf(answered.Request) is not { Subject: SaidInPaper { Week: var week }, Dealt: CommentsDealt dealt } request) return;
            Take(change, week, dealt, request);
            change.CloseRequest(request.Id);
        });
    }

    /// <summary>What was said on a year that is over.</summary>
    public static Seq<YearRemark> SaidOnTheYear(this Reading reading, int year) => reading.Row(RecordState.SaidOnYears.Table, year)?.All ?? [];

    /// <param name="spoke">In this paper: somebody else speaks on the year.</param>
    public static void Ask(Change change, Dice dice, int week, IReadOnlyCollection<Id<Unit>> spoke)
    {
        Reading now = change.Now;
        Seq<ToSay> all = [.. OfTheReport(now), .. OfTheNews(now, week), .. OfTheYear(now, dice, week, spoke)];
        if (all.Count > 0) change.Ask(new SaidInPaper(week), new CommentsDealt(all, SpokenWords.Ways(now), now.The<RecordNumbers>().LongestComment), standIn: []);
    }

    private static IEnumerable<ToSay> OfTheReport(Reading reading) => (reading.LastReport()?.Comments ?? []).Index().Select(one => Asked(reading, OfReport(one.Index), one.Item));

    private static IEnumerable<ToSay> OfTheNews(Reading reading, int week) =>
        from one in reading.PaperOf(week)!.News.Index()
        where one.Item.Comment is not null
        select Asked(reading, OfNews(one.Index), one.Item.Comment!) with { News = one.Item with { Comment = null } };

    private static IEnumerable<ToSay> OfTheYear(Reading reading, Dice dice, int week, IReadOnlyCollection<Id<Unit>> spoke)
    {
        if (reading.WeekOfYear(week) != 1) yield break;
        int year = reading.Year(week) - 1;
        Id<Unit>[] could = [.. reading.Mercs().Where(unit => reading.IsHere(unit) && !spoke.Contains(unit))];
        if (could.Length > 0) yield return Asked(reading, OnTheYear, dice.Pick(could)) with { Year = year };
        foreach (AwardGiven one in reading.AwardsOf(year).Where(one => reading.IsHere(one.To))) yield return Asked(reading, OfAward(one.Award), one.To) with { Award = one, Year = year };
    }

    /// <summary>Each text by itself: what wasn't answered stays as it was written.</summary>
    private static void Take(Change change, int week, CommentsDealt dealt, Request answered)
    {
        if (change.Now.Of(RecordState.Report.Part) is { Last: { } report } && report.Week == week - 1)
            change.Set(RecordState.Report, new(report with { Comments = report.Comments.Index().Select(one => SpokenWords.With(one.Item, OfReport(one.Index), answered)).ToSeq() }));
        Paper paper = change.Now.PaperOf(week)!;
        change.Put(RecordState.Papers, week, paper with
        {
            News = paper.News.Index().Select(one => one.Item.Comment is { } comment ? one.Item with { Comment = SpokenWords.With(comment, OfNews(one.Index), answered) } : one.Item).ToSeq(),
        });
        foreach (IGrouping<int, ToSay> year in dealt.All.Where(one => one.Year is not null).GroupBy(one => one.Year!.Value))
            change.Put(RecordState.SaidOnYears, year.Key, new(year.Select(one => InTheirWords(one, answered)).OfType<YearRemark>().ToSeq()));
    }

    private static YearRemark? InTheirWords(ToSay one, Request answered) =>
        SpokenWords.Of(one.Field, answered) is { } said ? new(one.By, said.Says, said.Sounds) { For = one.Award?.Award } : null;

    private static ToSay Asked(Reading reading, string field, Id<Unit> by) => new(field, by, reading.Describe(by));

    private static ToSay Asked(Reading reading, string field, Remark remark) => Asked(reading, field, remark.By) with { Moment = remark.Moment, About = remark.About is { } about ? reading.Describe(about) : null };

    private static string OfReport(int index) => $"report-{index + 1}";
    private static string OfNews(int index) => $"news-{index + 1}";
    private static string OfAward(Key<Award> award) => $"award-{award.Name}";
}
