using Misfits.Core;
using Misfits.Fight;
using Misfits.Relations;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>Everything that is still told of somebody years later.</summary>
public enum Happening
{
    Founded, Joined, Captured, MadeThrall, SentToPens, WonOver, Left, Sold, Escaped, Retired, CameBack, CaughtAgain,
    QuestWon, QuestLost, FirstWin, RaidBeaten, LentOut,
    Wounded, Healed,
    GoodFriends, BestFriends, SwornEnemies, FellInLove, BrokeUp, MadeUp, Engaged, Married, Divorced, KinFound, KinInChains, ChildBorn, ChildHome,
    LessonFinished, LevelReached, FirstAtLevel, StarGained, SkillLearned, AwardWon, YearsWithUs, EpithetEarned,
    FirstOfAGood, InTheNews, InWords,
}

public enum MemoryGroup { ComingAndGoing, Quests, Wounds, BetweenPeople, GrowthAndFame, Work, Events, InWords }

/// <summary>What somebody was in it.</summary>
public enum RoleIn
{
    /// <summary>It happened to them. Two of them: to each with the other.</summary>
    Subject,
    /// <summary>They did it, or helped: who found a newcomer, a teacher, a Doctor.</summary>
    Helper,
    /// <summary>They were on that quest.</summary>
    Squad,
    /// <summary>They were close to whom it happened to.</summary>
    Close,
}

/// <summary>What is seen beside a memory.</summary>
public enum MemoryPicture { Themselves, TheOther, Place, Story, Opening, NewHome, Skill, Wound, Good, Icon }

/// <summary>One kind of memory: how each of those in it tells it. Of several that fit, the rarest is kept.</summary>
public sealed record MemoryKind(Key<MemoryKind> Key, int Order, MemoryGroup Group, Happening What, Seq<MemorySide> Sides) : IRow<MemoryKind>, IWorded
{
    /// <summary>Of a quest. None: of any, or there is none in it.</summary>
    public Key<Difficulty>? Difficulty { get; init; }
    /// <summary>A level or a number of years. None: it needs none.</summary>
    public Milestones? Reached { get; init; }

    public IEnumerable<string> Words => Sides.SelectMany(side => side.Seconds.Select(second => WordOf(side.Role, second)).Prepend(WordOf(side.Role)));

    public MemorySide SideOf(RoleIn role) => Sides.First(side => side.Role == role);

    /// <summary>The name of a line in the texts: "helper", and "helper-with-the-place" below it.</summary>
    internal static string WordOf(RoleIn role, SecondLine? second = null)
    {
        string first = role.ToString().ToLowerInvariant();
        return second is null ? first : $"{first}-{second.Name}";
    }
}

/// <summary>How those of one role tell it.</summary>
public sealed record MemorySide(RoleIn Role, MemoryPicture Picture)
{
    /// <summary>How often such a thing happens to somebody. None: the story, or whoever wrote it, says it.</summary>
    public MemoryRarity? Rarity { get; init; }
    /// <summary>The first that has all it needs stands under the line.</summary>
    public Seq<SecondLine> Seconds { get; init; } = [];
    /// <summary>What a letter of the retired calls it. None: no letter tells it.</summary>
    public Key<LetterMemory>? Letter { get; init; }
}

/// <param name="Needs">What must be there to be said: a place, other names.</param>
public sealed record SecondLine(string Name, Seq<string> Needs);

/// <summary>Numbers worth remembering: these, or all from one on, or every so many.</summary>
public sealed record Milestones
{
    public Seq<int> At { get; init; } = [];
    public int? From { get; init; }
    public int? Every { get; init; }

    public bool Has(int number) => At.Contains(number) || number >= From || number > 0 && Every is { } every && number % every == 0;
}

/// <summary>What somebody close was, as it is said of them: "her husband", whole for each language.</summary>
public sealed record CloseOne(Key<CloseOne> Key) : IRow<CloseOne>, IWorded
{
    public Bond? Bond { get; init; }
    public Key<Tie>? Tie { get; init; }

    public IEnumerable<string> Words => from who in Enum.GetValues<Gender>() from to in Enum.GetValues<Gender>() select WordOf(who, to);

    internal static string WordOf(Gender who, Gender to) => $"{who.ToString().ToLowerInvariant()}-for-{to.ToString().ToLowerInvariant()}";
}

internal static class MemoryKinds
{
    private static readonly Index<Happening, MemoryKind> ByHappening = new("kinds of memory", reading => reading.Defs<MemoryKind>(), kind => kind.What);

    private static readonly Index<Closeness, CloseOne> ByCloseness = new("how the close are called", reading => reading.Defs<CloseOne>(), one => new(one.Bond, one.Tie));

    /// <summary>None: it is nothing to remember.</summary>
    /// <param name="number">A level, or years.</param>
    public static MemoryKind? KindOf(this Reading reading, Happening what, Key<Difficulty>? difficulty = null, int? number = null) => reading.At(ByHappening, what)
        .Where(kind => (kind.Difficulty is null || kind.Difficulty == difficulty) && (kind.Reached is null || number is { } reached && kind.Reached.Has(reached))).MaxBy(Rarest);

    public static MemoryRarity? Rarest(this MemoryKind kind) => kind.Sides.Max(side => side.Rarity);

    public static CloseOne CalledFor(this Reading reading, Closeness tie) => reading.At(ByCloseness, tie).Single();
}
