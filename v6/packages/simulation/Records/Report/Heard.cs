using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Records;

/// <summary>What was told and is still in no report and no newspaper.</summary>
internal sealed record Heard(Seq<HeardFact> All);

/// <summary>Who it fits is looked at as it is told: a week later the quest it speaks of is off the board.</summary>
/// <param name="News">Small news that could tell of it.</param>
internal sealed record HeardFact(Fact Of, Seq<FittingNews> News, Seq<FittingComment> Comments)
{
    /// <summary>A report had it: it waits for the newspaper alone.</summary>
    public bool IsReported { get; init; }
}

internal sealed record FittingNews(Key<News> News, Id<Unit>? A, Id<Unit>? B);

/// <param name="By">Any of these may say it. None: anybody here.</param>
internal sealed record FittingComment(Key<Comment> Comment, Seq<Id<Unit>> By, Id<Unit>? About);

internal static class Hearing
{
    private static readonly Index<string, (string Fact, News Row)> NewsOf = new("small news by fact", reading => from row in reading.Defs<News>() from fact in row.After.AwaitedFacts() select (fact, row), one => one.Fact);

    private static readonly Index<string, (string Fact, Comment Row)> CommentsOn = new("comments by fact", reading => from row in reading.Defs<Comment>() from fact in row.After.AwaitedFacts() select (fact, row), one => one.Fact);

    /// <summary>What can be said as things stand.</summary>
    private static readonly Derived<TheGame, Seq<Comment>> AtAnyTime = new("comments on how things stand", (reading, _) => reading.Defs<Comment>().Where(row => !row.After.NeedAFact()).ToSeq());

    public static Seq<HeardFact> HeardSoFar(this Reading reading) => reading.Of(RecordState.Heard.Part).All;

    public static void Hear(Change change, Fact fact)
    {
        Reading now = change.Now;
        string name = fact.GetType().Name;
        Seq<(string Fact, News Row)> allNews = now.At(NewsOf, name);
        Seq<(string Fact, Comment Row)> allComments = now.At(CommentsOn, name);
        // Most facts are of this kind, hundreds in a week.
        if (allNews.Count + allComments.Count == 0 && !IsForReport(fact)) return;
        Cast told = Cast.Of(fact);
        Seq<FittingNews> news = allNews.Where(one => !now.IsUsedUp(one.Row)).SelectMany(one => now.WhoeverFits(one.Row.After, told).Take(1).Select(cast => new FittingNews(one.Row.Key, cast.Maybe(UnitsModule.A), cast.Maybe(UnitsModule.B)))).ToSeq();
        Seq<FittingComment> comments = allComments.SelectMany(one => Fitting(now, one.Row, told)).ToSeq();
        if (news.Count + comments.Count == 0 && !IsForReport(fact)) return;
        change.Set(RecordState.Heard, new([.. now.HeardSoFar(), new(fact, news, comments)]));
    }

    public static IEnumerable<FittingComment> OnHowThingsStand(Reading reading) => reading.Get(AtAnyTime).SelectMany(row => Fitting(reading, row, Cast.Nobody));

    /// <summary>A new kind of thing in the report is a new line here.</summary>
    public static bool IsForReport(Fact fact) => fact is QuestEnded or SideQuestDone or CaptiveSold or Converted or Wounded or LevelRose or SkillLevelRose or LessonFinished or LessonWaited or UnitTiredOfWaiting or TreatmentUnpaid or WentHungry or RungReached or TierReached
        or XpGained { Why: Unlearned.Full };

    private static IEnumerable<FittingComment> Fitting(Reading reading, Comment row, Cast start) =>
        from cast in reading.WhoeverFits(row.After, start)
        group cast.Maybe(UnitsModule.A) by cast.Maybe(UnitsModule.B) into said
        select new FittingComment(row.Key, said.OfType<Id<Unit>>().ToSeq(), said.Key);
}
