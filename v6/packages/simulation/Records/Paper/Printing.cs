using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>The newspaper of the new week, when its event has come.</summary>
internal static class Printing
{
    public static void Print(Change change)
    {
        int week = change.Now.Week();
        Dice dice = change.Dice("what the newspaper prints", week);
        RecordNumbers numbers = change.Now.The<RecordNumbers>();
        // Nobody speaks twice in one paper.
        List<Id<Unit>> spoke = [.. SpokeOfRetirement(change.Now.NewsOfRetirement(week))];
        List<FrontComment> onTheFront = [];
        foreach (NewsStory story in change.Now.StoriesOf(week))
            if (OnStory(change.Now, dice, story, spoke) is { } remark)
            {
                spoke.Add(remark.By);
                onTheFront.Add(new(story.Id, remark));
            }
        Seq<(HeardFact Of, SmallNews News)> news = PickNews.Today(change, dice);
        Seq<(HeardFact On, Remark Says)> comments = change.Now.Comment(dice, news.Where(IsItsFirst).SelectMany(one => one.Of.Comments.Select(fits => (one.Of, fits))), numbers.CommentsInNews, spoke);
        change.Put(RecordState.Papers, week, new(
            news.Select(one => one.News with { Comment = IsItsFirst(one) ? comments.FirstOrDefault(comment => ReferenceEquals(comment.On, one.Of)).Says : null }).ToSeq(),
            onTheFront.ToSeq(),
            Beside(change.Now, numbers, week) is { } room ? Engravings.Print(change, dice, room).ToSeq() : [],
            numbers.AtTheSide.SelectMany(what => Engravings.Print(change, dice, what)).ToSeq()));
        LeaveForTheReport(change, news.Select(one => one.Of));
        OnTheYear.Say(change, dice, week, [.. spoke, .. comments.Select(comment => comment.Says.By)]);
        CommentsFromAi.Ask(change, week);
        StoryFromAi.Ask(change, week);
        change.Tell(new PaperPrinted(week));

        // What is told in two news is commented on beside the upper one.
        bool IsItsFirst((HeardFact Of, SmallNews News) one) => news.First(other => ReferenceEquals(other.Of, one.Of)) == one;
    }

    private static IEnumerable<Id<Unit>> SpokeOfRetirement(RetirementNews news) => new[] { news.Leaver?.Remark, news.Returner?.Remark, news.Returner?.OwnWords }.OfType<Remark>().Select(remark => remark.By);

    private static Remark? OnStory(Reading reading, Dice dice, NewsStory story, List<Id<Unit>> spoke)
    {
        if (reading.Def(story.Event).Remark is not { } remark) return null;
        if (remark.Own is { } own && (own.Who == StoryPart.A ? story.A : story.B) is { } they && May(they, own.Moment)) return reading.Say(dice, they, own.Moment);
        Id<Unit>[] could = [.. reading.Company().Where(unit => unit != story.A && unit != story.B && May(unit, remark.Moment))];
        return could.Length == 0 ? null : reading.Say(dice, dice.Pick(could), remark.Moment);

        bool May(Id<Unit> unit, Key<Moment> moment) => reading.IsHere(unit) && reading.Def(moment).Who.Contains(reading.Unit(unit).Standing) && !spoke.Contains(unit);
    }

    /// <summary>What is engraved beside a small story, or where there is none. None: the front is full.</summary>
    private static Engraved? Beside(Reading reading, RecordNumbers numbers, int week)
    {
        if (reading.WeekOfYear(week) == 1 || reading.NewsOfRetirement(week) != new RetirementNews()) return null;
        return reading.StoriesOf(week) switch
        {
            [] => numbers.WithoutStory,
            [var story] when numbers.BesideStory.FirstOrDefault(one => one.Star == reading.Def(story.Event).Star) is { } beside => new(beside.Kind, beside.Many),
            _ => null,
        };
    }

    /// <summary>What was told since the last report belongs to the next one too; what the paper said of it is not said again.</summary>
    private static void LeaveForTheReport(Change change, IEnumerable<HeardFact> printed)
    {
        HashSet<HeardFact> told = new(printed, ReferenceEqualityComparer.Instance);
        change.Set(RecordState.Heard, new(change.Now.HeardSoFar().Where(one => !one.IsReported).Select(one => one with { News = [], Comments = told.Contains(one) ? [] : one.Comments })
            .Where(one => one.Comments.Count > 0 || Hearing.IsForReport(one.Of)).ToSeq()));
    }
}
