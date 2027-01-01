using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Records;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>What somebody has lived through, for their page of memories (docs/design/memories.md).</summary>
/// <param name="All">The oldest first.</param>
/// <param name="Greatest">The rarest of them, the rarest first.</param>
/// <param name="Years">From the first they remember something of to the one that runs.</param>
public sealed record MemoriesView(Id<Unit> Of, Seq<MemoryView> All, Seq<MemoryView> Greatest, Seq<int> Years)
{
    /// <summary>What is left of them when only these are wanted. None of a year: of their whole life.</summary>
    public Seq<MemoryView> Those(MemoryFilter filter, int? year = null) => All.Where(memory => (year is null || memory.Year == year) && filter.Lets(memory)).ToSeq();
}

/// <param name="OfYear">The week, from 1.</param>
/// <param name="With">Who else was in it. The first is the one who is named.</param>
/// <param name="Story">The week's event it came with: a press on it opens that.</param>
public sealed record MemoryView(int Week, int Year, int OfYear, Key<Season> Season, MemoryGroup Group, MemoryRarity Rarity, Line Says, Line? Below, MemoryShown Shown, Seq<CastView> With, FrontStory? Story);

/// <summary>What is seen beside a memory.</summary>
public abstract record MemoryShown
{
    public sealed record OfPerson(CastView Who) : MemoryShown;

    public sealed record OfStory(FrontStory Story) : MemoryShown;

    public sealed record OfPlace(RoomOnNotice Where) : MemoryShown;

    public sealed record OfSkill(Key<Skill> Skill) : MemoryShown;

    public sealed record OfGood(Key<Good> Good) : MemoryShown;

    /// <summary>They stand in the frame of what they won.</summary>
    public sealed record OfAward(Key<Award> Award, CastView Who) : MemoryShown;

    /// <summary>Its kind has a woodcut of its own.</summary>
    public sealed record OfKind(Key<MemoryKind> Kind) : MemoryShown;
}

/// <summary>Only these, each of the three if it is given.</summary>
/// <param name="From">As rare as this or rarer.</param>
public sealed record MemoryFilter(MemoryGroup? Group = null, Id<Unit>? With = null, MemoryRarity? From = null)
{
    public static readonly MemoryFilter Nothing = new();

    public bool Lets(MemoryView memory) => (Group is null || memory.Group == Group) && (With is not { } who || memory.With.Any(one => one.Unit == who)) && (From is null || memory.Rarity >= From);
}

public static class MemoryViews
{
    private static readonly Derived<Id<Unit>, MemoriesView> View = new("a page of memories", Of);

    public static MemoriesView MemoriesView(this Reading reading, Id<Unit> unit) => reading.Get(View, unit);

    private static MemoriesView Of(Reading reading, Id<Unit> unit)
    {
        Seq<MemoryView> all = Shown(reading, unit, reading.MemoriesOf(unit));
        int running = reading.YearNow(), first = all.Count == 0 ? running : all[0].Year;
        return new(unit, all, Shown(reading, unit, reading.GreatestOf(unit)), Enumerable.Range(first, running - first + 1).ToSeq());
    }

    private static Seq<MemoryView> Shown(Reading reading, Id<Unit> me, Seq<Recollection> memories) => memories.Select(memory => Shown(reading, me, memory)).ToSeq();

    private static MemoryView Shown(Reading reading, Id<Unit> me, Recollection memory)
    {
        FrontStory? story = memory.Of.Story is { } id && reading.NewsStory(id) is { } told ? reading.FrontStory(told, reading.PaperOf(memory.Week), isNow: false) : null;
        return new(memory.Week, reading.Year(memory.Week), reading.WeekOfYear(memory.Week), reading.SeasonOf(memory.Week).Key, memory.Kind.Group, memory.Rarity, memory.Says, memory.Below,
            PictureOf(reading, me, memory, story), memory.With.Select(who => reading.InCast(who, Pose.Idle)).ToSeq(), story);
    }

    private static MemoryShown PictureOf(Reading reading, Id<Unit> me, Recollection memory, FrontStory? story) => (memory.Picture, memory.Of) switch
    {
        (MemoryPicture.Story, _) when story is not null => new MemoryShown.OfStory(story),
        (MemoryPicture.TheOther, _) when memory.With is [var other, ..] => Person(reading, other),
        // Where they fought last there: it is the room that tells the places apart best.
        (MemoryPicture.Place, { Place: { } place }) when reading.Def(place) is var where => new MemoryShown.OfPlace(new($"{where.Picture}-{where.Rooms[^1].Key}", null)),
        (MemoryPicture.Skill, { About: AboutSkill about }) => new MemoryShown.OfSkill(about.Skill),
        (MemoryPicture.Good, { About: AboutGood about }) => new MemoryShown.OfGood(about.Good),
        (_, { About: AboutAward about }) => new MemoryShown.OfAward(about.Award, reading.InCast(me, Pose.Idle)),
        (MemoryPicture.Icon or MemoryPicture.Wound, _) => new MemoryShown.OfKind(memory.Kind.Key),
        // Also for the company's beginning and for new homes, until those pictures are there (6.11, 7.1).
        _ => Person(reading, me),
    };

    private static MemoryShown.OfPerson Person(Reading reading, Id<Unit> unit) => new(reading.InCast(unit, Pose.Idle));
}
