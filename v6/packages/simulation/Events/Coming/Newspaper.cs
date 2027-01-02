using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Retirement;

namespace Misfits.Events;

/// <summary>Which news a week has: what never waits, else the first in the queue, else one at random. What it tells is done as it is told.</summary>
public static class Newspaper
{
    private static readonly Index<int, NewsStory> ByWeek = new("events by week", reading => reading.Of(EventState.Told.Table).Values, story => story.Week);

    private static readonly Index<Id<Quest>, NewsStory> ByCard = new("events by their quest", reading => reading.Of(EventState.Told.Table).Values.Where(story => CardOf(story) is not null), story => CardOf(story)!.Value);

    private static readonly Derived<(Star Star, Side Side), Seq<Event>> Random = new("random events", (reading, of) =>
        reading.Defs<Event>().Where(row => row.Comes == Comes.Random && row.Star == of.Star && row.Side == of.Side).ToSeq());

    /// <summary>In the order in which they are told. Who retired and who came back stands in Retirement.</summary>
    public static Seq<NewsStory> StoriesOf(this Reading reading, int week) => reading.At(ByWeek, week).ToSeq();

    public static NewsStory? NewsStory(this Reading reading, Id<NewsStory> id) => reading.Row(EventState.Told.Table, id);

    /// <summary>The AI tells it. What it did stays as it is.</summary>
    public static void TellInWords(this Change change, Id<NewsStory> id, StoryInWords words) => change.Put(EventState.Told, id, change.Now.NewsStory(id)! with { InWords = words });

    /// <summary>The one that told of those who wait at this quest: raiders, collectors, somebody who ran away.</summary>
    public static NewsStory? StoryOfCard(this Reading reading, Id<Quest> card) => reading.At(ByCard, card) is [var story, ..] ? story : null;

    /// <summary>The quest it put on the board: a raid, collectors, somebody to catch. None: it brought none, or one like all others.</summary>
    public static Id<Quest>? CardOf(this NewsStory story) => story.Of switch { RaidCame raid => raid.Card, CollectorsCame came => came.Card, UnitRanAway ran => ran.Card, _ => null };

    /// <summary>The last week in which it came. None: it never did.</summary>
    internal static int? LastTold(this Reading reading, Key<Event> row) => reading.Row(EventState.LastTold.Table, row)?.Week;

    internal static void Come(Change change)
    {
        change.EndWhatIsOver();
        bool isFull = false;
        foreach ((Id<Waiting> id, Waiting news) in change.Now.Queue().TakeWhile(one => one.News.Rank == Rank.Must).ToArray()) isFull |= TellNext(change, id, news.Of);
        int week = change.Now.Week();
        if (isFull || change.Now.WeekOfYear(week) == 1 || change.Now.NewsOfRetirement(week) != new RetirementNews() || StillHolds(change.Now, week - 1)) return;
        foreach ((Id<Waiting> id, Waiting news) in change.Now.Queue().ToArray())
            if (TellNext(change, id, news.Of)) return;
        if (change.Now.BestTier().Order >= change.Now.Def(change.Now.The<EventNumbers>().RandomFrom).Order && AtRandom(change.Now, change.Dice("event", week)) is { } random) Tell(change, random, of: null);
    }

    /// <summary>After an event of several weeks comes one without.</summary>
    private static bool StillHolds(Reading reading, int week) => reading.StoriesOf(week).Any(story => story.Did.Any(done => done.Weeks > 1));

    /// <returns>Whether there was anything to tell.</returns>
    private static bool TellNext(Change change, Id<Waiting> id, Fact of)
    {
        change.Drop(EventState.Queue, id);
        if (!change.Now.IsStillSo(of)) return false;
        if (Find(change.Now, change.Dice("news", id.Number), of) is { } telling)
        {
            Tell(change, telling, of);
            return true;
        }
        // No story goes with it, but it has happened.
        _ = change.Bring(of, telling: null).Count();
        return false;
    }

    /// <summary>One that wasn't told lately, if there is such a one.</summary>
    private static Telling? Find(Reading reading, Dice dice, Fact of)
    {
        if (FamilyStories.Tells(of)) return FamilyStories.Find(reading, dice, of);
        Seq<Event> all = dice.Shuffle(reading.RowsFor(of));
        return all.OrderBy(row => WasLately(reading, row)).Select(row => Casts.Find(reading, dice, row, of)).FirstOrDefault(telling => telling is not null);
    }

    /// <summary>A star and a side are thrown, then of all that fit one by its weight. Does none fit, the other side, then a star less.</summary>
    private static Telling? AtRandom(Reading reading, Dice dice)
    {
        StarSize[] sizes = [.. reading.Defs<StarSize>().OrderBy(size => size.Star)];
        long thrown = dice.Below(Share.Whole);
        int star = 0;
        while (star < sizes.Length && (thrown -= sizes[star].Comes.Parts) >= 0) star++;
        if (star == sizes.Length) return null;
        Side side = dice.Chance(reading.The<EventNumbers>().Good) ? Side.Good : Side.Bad;
        for (; star >= 0; star--)
            foreach (Side one in new[] { side, side == Side.Good ? Side.Bad : Side.Good })
                foreach (Event row in dice.OneByOne(reading.Get(Random, (sizes[star].Star, one)), row => row.Weight))
                    if (!WasLately(reading, row) && Casts.Find(reading, dice, row, of: null) is { } telling) return telling;
        return null;
    }

    private static bool WasLately(Reading reading, Event row) => reading.LastTold(row.Key) is { } last && reading.Week() - last < reading.SizeOf(row.Star).Again;

    internal static void Tell(Change change, Telling telling, Fact? of)
    {
        Id<NewsStory> id = change.NewId<NewsStory>();
        // A child has no name before its birth, and no row of its own any more once it is home.
        Id<Person>? child = of switch { BirthdayDue birthday => change.Now.Child(birthday.Child).Person, ReturnDue back => change.Now.Child(back.Child).Person, _ => null };
        Seq<Deed> brought = of is null ? [] : change.Bring(of, telling).ToSeq();
        if (of is BirthDue birth) child = change.Now.Child(birth.Child).Person;
        Doing doing = new(change, telling, change.Dice("what an event does", id.Number));
        Seq<Deed> did = [.. brought, .. doing.All()];
        change.Put(EventState.Told, id, new(id, change.Now.Week(), telling.Row.Key, telling.Number) { Of = of, A = telling.A, B = telling.B, C = child, With = [.. doing.Named, .. Nickname(of)], Did = did });
        change.Put(EventState.LastTold, telling.Row.Key, new(change.Now.Week()));
        change.Tell(new EventCame(id));
    }

    /// <summary>"They call {A} {nickname} now."</summary>
    private static Seq<Slot> Nickname(Fact? of) => of is EpithetEarned earned ? [new("nickname", new OwnEpithet(earned.Unit, earned.Epithet))] : [];
}
