using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>One thing that happened, however many people are in it: facts and never a sentence, so everybody tells it from their own side.</summary>
public sealed record Memory(Key<MemoryKind> Kind, Seq<Witness> People)
{
    /// <summary>Of a quest: what is seen of it.</summary>
    public Key<Place>? Place { get; init; }
    /// <summary>What it is called where it happened.</summary>
    public Line? Where { get; init; }
    public About? About { get; init; }
    /// <summary>The news it came with.</summary>
    public Id<NewsStory>? Story { get; init; }
}

/// <summary>Somebody who was in it.</summary>
public sealed record Witness(Id<Unit> Unit, RoleIn Role)
{
    /// <summary>What the one they tell of was to them in that week. None: it isn't said.</summary>
    public Closeness? Tie { get; init; }
}

/// <summary>What a memory is about, besides people.</summary>
public abstract record About;

/// <param name="Level">None: it isn't about one.</param>
/// <param name="Star">The same.</param>
public sealed record AboutSkill(Key<Skill> Skill, int? Level = null, Star? Star = null) : About;

/// <param name="Name">Which of the names this kind has at this star, from 1.</param>
public sealed record AboutWound(Key<InjuryKind> Kind, Star Star, int Name) : About;

public sealed record AboutGood(Key<Good> Good) : About;

public sealed record AboutAward(Key<Award> Award) : About;

public sealed record AboutEpithet(Key<Epithet> Epithet) : About;

public sealed record AboutYears(int Years) : About;

/// <summary>What no kind covers. Whoever writes it says how rare it is; no rule reads it.</summary>
public sealed record AboutWords(string Text, MemoryRarity Rarity) : About;

/// <summary>All that happened in a week, in the order in which it did.</summary>
internal sealed record Chapter(Seq<Memory> Memories);

/// <summary>What only the first of the company can do, and was done.</summary>
/// <param name="Levels">A merc had this skill at this level.</param>
internal sealed record Firsts(Seq<Key<Difficulty>> Won, Seq<AboutSkill> Levels);

public static class History
{
    private static readonly Index<Id<Unit>, (int Week, Memory Memory, Witness As)> ByUnit = new("memories by unit",
        reading => from chapter in reading.Of(RecordState.History.Table) from memory in chapter.Value.Memories from one in memory.People select (chapter.Key, memory, one), lived => lived.As.Unit);

    /// <summary>What no kind of memory covers, such as a promise made in talk.</summary>
    public static void RememberInWords(this Change change, Id<Unit> unit, string text, MemoryRarity rarity) =>
        change.Remember(Happening.InWords, [new(unit, RoleIn.Subject)], memory => memory with { About = new AboutWords(text, rarity) });

    internal static Seq<Memory> HappenedIn(this Reading reading, int week) => reading.Row(RecordState.History.Table, week)?.Memories ?? [];

    /// <summary>All that somebody was in, the oldest first.</summary>
    internal static Seq<(int Week, Memory Memory, Witness As)> LivedBy(this Reading reading, Id<Unit> unit) => reading.At(ByUnit, unit);

    /// <summary>Writes it down, if it is a thing to remember.</summary>
    internal static void Remember(this Change change, Happening what, Seq<Witness> people, Func<Memory, Memory>? with = null)
    {
        if (change.Now.KindOf(what) is { } kind) change.Remember(kind, people, with);
    }

    /// <param name="week">Whose paper tells it. None: this one.</param>
    internal static void Remember(this Change change, MemoryKind kind, Seq<Witness> people, Func<Memory, Memory>? with = null, int? week = null)
    {
        int into = week ?? change.Now.Week();
        Memory memory = new(kind.Key, people);
        change.Put(RecordState.History, into, new([.. change.Now.HappenedIn(into), with is null ? memory : with(memory)]));
    }

    /// <summary>One more was in it.</summary>
    internal static void Join(this Change change, int week, Memory memory, Witness one) => change.Rewrite(week, memory, memory with { People = [.. memory.People, one] });

    internal static void Rewrite(this Change change, int week, Memory was, Memory now) =>
        change.Put(RecordState.History, week, new(change.Now.HappenedIn(week).Select(memory => ReferenceEquals(memory, was) ? now : memory).ToSeq()));
}
