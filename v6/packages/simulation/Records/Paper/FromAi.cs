using Misfits.Asks;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>What people say in one week's paper, in the report it comes with, and before the painting of a new tier.</summary>
public sealed record SaidInPaper(int Week) : Whom;

/// <summary>One who speaks. Of these, what is there says of what.</summary>
/// <param name="Field">Of the answer.</param>
public sealed record ToSay(string Field, Id<Unit> By, Described Who)
{
    /// <summary>What it is about. They have a written line for it.</summary>
    public required Key<Moment> Moment { get; init; }
    public Described? About { get; init; }
    public SmallNews? News { get; init; }
    /// <summary>They won it.</summary>
    public AwardGiven? Award { get; init; }
    /// <summary>The year that is over.</summary>
    public int? Year { get; init; }
}

/// <summary>All of a week in one request. The front's comment on an event is not here: it comes with that event's own.</summary>
public sealed record CommentsDealt(Seq<ToSay> All, Seq<Key<Noise>> HowSaid, int Longest) : Dealt
{
    public override AskSwitch Switch => AskSwitch.WhatPeopleSay;
    public override bool IsKeptByAsker => true;

    public override IEnumerable<Field> Form() => All.SelectMany(one => SpokenWords.Form(one.Field, one.Who, Longest, HowSaid));
}

internal static class CommentsFromAi
{
    public static void Add(Registry to)
    {
        to.Whom<SaidInPaper>();
        to.Says<CommentsDealt>();
        to.Hear<Answered>((change, answered) =>
        {
            if (change.Now.RequestOf(answered.Request) is not { Subject: SaidInPaper { Week: var week }, Dealt: CommentsDealt } request) return;
            Take(change, week, request);
            change.CloseRequest(request.Id);
        });
    }

    public static void Ask(Change change, int week)
    {
        Reading now = change.Now;
        Seq<ToSay> all = [.. OfTheReport(now), .. OfTheTier(now), .. OfTheNews(now, week), .. OfTheYear(now, week)];
        if (all.Count > 0) change.Ask(new SaidInPaper(week), new CommentsDealt(all, SpokenWords.Ways(now), now.The<RecordNumbers>().LongestComment), standIn: []);
    }

    private static IEnumerable<ToSay> OfTheReport(Reading reading) => (reading.LastReport()?.Comments ?? []).Index().Select(one => Asked(reading, OfReport(one.Index), one.Item));

    private static IEnumerable<ToSay> OfTheTier(Reading reading) => (reading.LastReport()?.AtNewTier ?? []).Index().Select(one => Asked(reading, AtTier(one.Index), one.Item));

    private static IEnumerable<ToSay> OfTheNews(Reading reading, int week) =>
        from one in reading.PaperOf(week)!.News.Index()
        where one.Item.Comment is not null
        select Asked(reading, OfNews(one.Index), one.Item.Comment!) with { News = one.Item with { Comment = null } };

    private static IEnumerable<ToSay> OfTheYear(Reading reading, int week) => reading.YearBefore(week) is not { } year ? [] :
        from one in reading.SaidOnTheYear(year)
        select Asked(reading, OfYear(one), one.Remark) with { Award = reading.AwardsOf(year).FirstOrDefault(award => award.Award == one.For), Year = year };

    /// <summary>Each text by itself: what wasn't answered stays as it was written.</summary>
    private static void Take(Change change, int week, Request answered)
    {
        if (change.Now.Of(RecordState.Report.Part) is { Last: { } report } && report.Week == week - 1)
            change.Set(RecordState.Report, new(report with
            {
                Comments = report.Comments.Index().Select(one => SpokenWords.With(one.Item, OfReport(one.Index), answered)).ToSeq(),
                AtNewTier = report.AtNewTier.Index().Select(one => SpokenWords.With(one.Item, AtTier(one.Index), answered)).ToSeq(),
            }));
        Paper paper = change.Now.PaperOf(week)!;
        change.Put(RecordState.Papers, week, paper with
        {
            News = paper.News.Index().Select(one => one.Item.Comment is { } comment ? one.Item with { Comment = SpokenWords.With(comment, OfNews(one.Index), answered) } : one.Item).ToSeq(),
        });
        if (change.Now.YearBefore(week) is { } year)
            change.Put(RecordState.SaidOnYears, year, new(change.Now.SaidOnTheYear(year).Select(one => one with { Remark = SpokenWords.With(one.Remark, OfYear(one), answered) }).ToSeq()));
    }

    private static ToSay Asked(Reading reading, string field, Remark remark) => new(field, remark.By, reading.Describe(remark.By)) { Moment = remark.Moment, About = remark.About is { } about ? reading.Describe(about) : null };

    private static string OfReport(int index) => $"report-{index + 1}";
    private static string AtTier(int index) => $"tier-{index + 1}";
    private static string OfNews(int index) => $"news-{index + 1}";
    private static string OfYear(YearRemark one) => one.For is { } award ? $"award-{award.Name}" : "year";
}
