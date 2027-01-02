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
        Tells.OnceEach when !news.IsOfTheVeryFirst => reading.Row(RecordState.NewsTold.Table, news.Key) is not null,
        Tells.OnceEach or Tells.OnceInAll => reading.At(ToldOfKind, news.Kind).Any(),
        _ => false,
    };

    /// <summary>What happened, the same of the same people once. The most stars first.</summary>
    public static Seq<(HeardFact Of, SmallNews News)> Today(Change change, Dice dice)
    {
        List<(HeardFact Of, SmallNews News, Star Star)> told = [];
        HashSet<object> saidOf = [];
        foreach (HeardFact fact in change.Now.HeardSoFar().Where(one => one.News.Count > 0).OrderByDescending(one => one.News.Max(news => change.Now.Def(news.News).Star)))
        {
            foreach (SmallNews news in Pick(change.Now, dice, fact))
            {
                News row = change.Now.Def(news.News);
                // Two wounds of one person are one news; two buildings that stand are two.
                if (!saidOf.Add(news.A is null && news.B is null ? (row.Kind, row.After) : (row.Kind, news.A, news.B))) continue;
                change.CountTold(news);
                told.Add((fact, news, row.Star));
            }
        }
        return told.OrderByDescending(one => one.Star).Select(one => (one.Of, one.News)).ToSeq();
    }

    /// <summary>
    /// A fact that is a first in several ways is told in each of them, and now: weeks later it would be no first any more (point 4760). Any other is told once,
    /// with the most stars.
    /// </summary>
    private static Seq<SmallNews> Pick(Reading reading, Dice dice, HeardFact fact)
    {
        (FittingNews Fits, News Row)[] fitting = [.. fact.News.Select(fits => (fits, reading.Def(fits.News))).Where(one => !reading.IsUsedUp(one.Item2) && MayPlay(reading, one.Item2, one.fits))];
        (FittingNews Fits, News Row)[][] firsts = [.. fitting.Where(one => reading.Def(one.Row.Kind).Tells != Tells.Always).GroupBy(one => one.Row.Kind).Select(ofKind => ofKind.ToArray())];
        return (firsts.Length > 0 ? firsts : [fitting]).Select(among => PickOne(reading, dice, among, fact.Of)).OfType<SmallNews>().ToSeq();
    }

    /// <summary>Of all the stories that fit, with the most stars, one that was told least.</summary>
    private static SmallNews? PickOne(Reading reading, Dice dice, IEnumerable<(FittingNews Fits, News Row)> among, Fact of)
    {
        var best = among.SelectMany(one => reading.StoriesFor(one.Row.Stories, one.Fits.A, one.Fits.B).Select(number => (one.Fits, one.Row, Number: number, Times: reading.TimesTold(one.Row.Key, number))))
            .GroupBy(one => one.Row.Star).MaxBy(group => group.Key);
        if (best is null) return null;
        int least = best.Min(one => one.Times);
        (FittingNews fits, _, int story, _) = dice.Pick([.. best.Where(one => one.Times == least)]);
        return new(fits.News, story) { A = fits.A, B = fits.B, With = NamedBy(reading, of) };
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
