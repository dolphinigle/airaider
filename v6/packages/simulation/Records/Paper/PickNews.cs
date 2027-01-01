using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>How often each story of one small news was told, by its number.</summary>
internal sealed record TimesTold(ImmutableSortedDictionary<int, int> ByStory);

/// <summary>Which small news tells of what happened, and with which of its stories.</summary>
internal static class PickNews
{
    private static readonly Index<Key<NewsKind>, (Key<NewsKind> Kind, Key<News> News)> ToldOfKind = new("small news told, by kind", reading => from one in reading.Of(RecordState.NewsTold.Table) select (reading.Def(one.Key).Kind, one.Key), one => one.Kind);

    /// <summary>It is told once in a company, and it was.</summary>
    public static bool IsUsedUp(this Reading reading, News news) => reading.Def(news.Kind).Tells switch
    {
        Tells.OnceEach => reading.Row(RecordState.NewsTold.Table, news.Key) is not null,
        Tells.OnceInAll => reading.At(ToldOfKind, news.Kind).Any(),
        _ => false,
    };

    /// <summary>One for each thing that happened, the same of the same people once. The most stars first.</summary>
    public static Seq<(HeardFact Of, SmallNews News)> Today(Change change, Dice dice)
    {
        List<(HeardFact Of, SmallNews News, Star Star)> told = [];
        HashSet<object> saidOf = [];
        foreach (HeardFact fact in change.Now.HeardSoFar().Where(one => one.News.Count > 0).OrderByDescending(one => one.News.Max(news => change.Now.Def(news.News).Star)))
        {
            if (Pick(change.Now, dice, fact) is not { } news) continue;
            News row = change.Now.Def(news.News);
            // Two wounds of one person are one news; two buildings that stand are two.
            if (!saidOf.Add(news.A is null && news.B is null ? (row.Kind, row.After) : (row.Kind, news.A, news.B))) continue;
            change.CountTold(news);
            told.Add((fact, news, row.Star));
        }
        return told.OrderByDescending(one => one.Star).Select(one => (one.Of, one.News)).ToSeq();
    }

    /// <summary>A kind that is told once goes before one that is always told, then the one with more stars; of all the stories that fit then, one that was told least.</summary>
    private static SmallNews? Pick(Reading reading, Dice dice, HeardFact fact)
    {
        var best = fact.News.Select(fits => (Fits: fits, Row: reading.Def(fits.News)))
            .Where(one => !reading.IsUsedUp(one.Row) && MayPlay(reading, one.Row, one.Fits))
            .SelectMany(one => reading.StoriesFor(one.Row.Stories, one.Fits.A, one.Fits.B).Select(number => (one.Fits, one.Row, Number: number, Times: reading.TimesTold(one.Row.Key, number))))
            .GroupBy(one => (IsOnce: reading.Def(one.Row.Kind).Tells != Tells.Always, one.Row.Star)).MaxBy(group => group.Key);
        if (best is null) return null;
        int least = best.Min(one => one.Times);
        (FittingNews fits, _, int story, _) = dice.Pick([.. best.Where(one => one.Times == least)]);
        return new(fits.News, story) { A = fits.A, B = fits.B, With = NamedBy(reading, fact.Of) };
    }

    /// <summary>A romance that is about the two of them is told of the player's own person too: the player chose it. In any other they don't play the lover.</summary>
    private static bool MayPlay(Reading reading, News row, FittingNews fits) => row.Romantic.Count > 1
        || !(row.Romantic.Contains(StoryPart.A) && reading.IsYoursToLove(fits.A)) && !(row.Romantic.Contains(StoryPart.B) && reading.IsYoursToLove(fits.B));

    /// <summary>What a text can name that the fact alone knows.</summary>
    private static Seq<Slot> NamedBy(Reading reading, Fact fact) => fact switch
    {
        StarChanged star => [new("skill", reading.NameOf(star.Skill))],
        EpithetEarned earned => [new("nickname", new OwnEpithet(earned.Unit, earned.Epithet))],
        QuestEnded ended => [new("difficulty", reading.NameOf(ended.Walk.Quest.Difficulty))],
        _ => [],
    };

    private static int TimesTold(this Reading reading, Key<News> news, int story) => reading.Row(RecordState.NewsTold.Table, news)?.ByStory.GetValueOrDefault(story) ?? 0;

    private static void CountTold(this Change change, SmallNews news)
    {
        ImmutableSortedDictionary<int, int> before = change.Now.Row(RecordState.NewsTold.Table, news.News)?.ByStory ?? ImmutableSortedDictionary<int, int>.Empty;
        change.Put(RecordState.NewsTold, news.News, new(before.SetItem(news.Story, before.GetValueOrDefault(news.Story) + 1)));
    }
}
