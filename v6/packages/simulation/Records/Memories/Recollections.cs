using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Retirement;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>A memory as somebody tells it on their page.</summary>
/// <param name="Says">"Silvan, her husband, came back from retirement".</param>
/// <param name="Below">A second line. None: nothing more is to say.</param>
/// <param name="With">Who else was in it. The first is the one who is named.</param>
/// <param name="Of">For its picture.</param>
public sealed record Recollection(int Week, MemoryKind Kind, MemoryRarity Rarity, MemoryPicture Picture, Line Says, Line? Below, Seq<Id<Unit>> With, Memory Of);

/// <summary>What everybody has lived through. Only what happened is kept; how rare it is, and how it is told, is made when somebody looks.</summary>
public static class Recollections
{
    private const string Name = "name", Names = "names", TheTie = "tie", ThePlace = "place", TheSkill = "skill";

    /// <summary>What a line can have in it. The check knows no other.</summary>
    internal static readonly Seq<string> Slots = [Name, Names, TheTie, ThePlace, TheSkill, "level", "got", "healed", "wound", "good", "award", "epithet", "deed", "years", "title", "text"];

    private static readonly Derived<Id<Unit>, Seq<Recollection>> All = new("memories as they are told", (reading, unit) => reading.LivedBy(unit).Select(lived => Tell(reading, lived.Week, lived.Memory, lived.As)).ToSeq());

    /// <summary>The oldest first.</summary>
    public static Seq<Recollection> MemoriesOf(this Reading reading, Id<Unit> unit) => reading.Get(All, unit);

    /// <summary>The rarest of their life, and of those as rare the older first.</summary>
    public static Seq<Recollection> GreatestOf(this Reading reading, Id<Unit> unit)
    {
        RecordNumbers numbers = reading.The<RecordNumbers>();
        return reading.MemoriesOf(unit).Where(memory => memory.Rarity >= numbers.GreatFrom).OrderByDescending(memory => memory.Rarity).ThenBy(memory => memory.Week).Take(numbers.MostGreat).ToSeq();
    }

    /// <summary>What a letter can tell of theirs, the oldest first. A skill is said by what one does.</summary>
    internal static Seq<Remembered> ForALetter(this Reading reading, Id<Unit> unit) =>
    [
        .. from lived in reading.LivedBy(unit)
           let side = reading.Def(lived.Memory.Kind).SideOf(lived.As.Role)
           where side.Letter is not null
           let letter = side.Letter!.Value
           let told = Tell(reading, lived.Week, lived.Memory, lived.As)
           let says = SlotsOf(reading, lived.Memory, lived.As).ToDictionary(slot => slot.Name)
           select new Remembered(letter, told.Rarity, reading.Def(letter).With.Select(name =>
               name == TheSkill && lived.Memory.About is AboutSkill about ? new Slot(name, reading.WordOf(about.Skill, "doing")) : says[name]).ToSeq(), told.Says),
    ];

    private static Recollection Tell(Reading reading, int week, Memory memory, Witness me)
    {
        MemoryKind kind = reading.Def(memory.Kind);
        MemorySide side = kind.SideOf(me.Role);
        Seq<Slot> with = SlotsOf(reading, memory, me);
        SecondLine? below = side.Seconds.FirstOrDefault(second => second.Needs.All(needed => with.Any(slot => slot.Name == needed)));
        return new(week, kind, side.Rarity ?? RarityOf(reading, memory), side.Picture, SaidAs(reading, kind, MemoryKind.WordOf(me.Role), with), below is null ? null : SaidAs(reading, kind, MemoryKind.WordOf(me.Role, below), with),
            [.. NamedBy(memory, me) is { } named ? [named.Unit] : Array.Empty<Id<Unit>>(), .. memory.People.Where(other => other != me && other != NamedBy(memory, me)).Select(other => other.Unit)], memory);
    }

    private static Line SaidAs(Reading reading, MemoryKind kind, string word, Seq<Slot> with) => reading.WordOf(kind.Key, word) with { With = with };

    private static MemoryRarity RarityOf(Reading reading, Memory memory) => memory switch
    {
        { About: AboutWords words } => words.Rarity,
        // One star is Common, five are Legendary.
        { Story: { } story } => (MemoryRarity)(reading.Def(reading.NewsStory(story)!.Event).Star.Whole - 1),
        _ => throw new InvalidOperationException($"Nothing says how rare {memory.Kind} is."),
    };

    private static Seq<Slot> SlotsOf(Reading reading, Memory memory, Witness me) => [.. AboutPeople(reading, memory, me), .. AboutOf(reading, memory, me)];

    /// <summary>
    /// The other one it happened to; whoever helped, or was close to, the one it happened to names them, and is named by them. Of a squad nobody is before
    /// the others.
    /// </summary>
    private static Witness? NamedBy(Memory memory, Witness me) =>
        memory.People.FirstOrDefault(other => other != me && other.Role == RoleIn.Subject) ?? (me.Role == RoleIn.Subject ? memory.People.FirstOrDefault(other => other.Role is RoleIn.Helper or RoleIn.Close) : null);

    private static IEnumerable<Slot> AboutPeople(Reading reading, Memory memory, Witness me)
    {
        if (NamedBy(memory, me) is { } named)
        {
            yield return new(Name, new Somebody(named.Unit));
            if (me.Tie is { } tie) yield return new(TheTie, reading.WordOf(reading.CalledFor(tie).Key, CloseOne.WordOf(reading.Unit(named.Unit).Gender, reading.Unit(me.Unit).Gender)));
        }
        Said[] others = [.. memory.People.Where(other => other != me && other.Role == me.Role).Select(other => new Somebody(other.Unit))];
        if (others.Length > 0) yield return new(Names, others.Length == 1 ? others[0] : Line.Of("records/and", ("first", others[..^1].Aggregate((first, more) => Line.Of("records/comma", ("first", first), ("more", more)))), ("last", others[^1])));
        if (memory.Where is { } where) yield return new(ThePlace, where);
    }

    private static Seq<Slot> AboutOf(Reading reading, Memory memory, Witness me) => memory.About switch
    {
        AboutSkill { Level: { } level } about => [new(TheSkill, reading.NameOf(about.Skill)), new("level", Amount.Of(level))],
        AboutSkill about => [new(TheSkill, reading.NameOf(about.Skill))],
        AboutWound about =>
        [
            new("wound", reading.WordOf(about.Kind, InjuryKind.NameOf(about.Star, about.Name))),
            new("got", reading.WordOf(about.Kind, InjuryKind.GotOf(about.Star, about.Name))),
            new("healed", reading.WordOf(about.Kind, InjuryKind.HealedOf(about.Star, about.Name))),
        ],
        AboutGood about => [new("good", reading.NameOf(about.Good))],
        AboutAward about => [new("award", reading.NameOf(about.Award))],
        AboutEpithet about => [new("epithet", new OwnEpithet(me.Unit, about.Epithet)), new("deed", reading.WordOf(about.Epithet, "deed"))],
        AboutYears about => [new("years", Amount.Of(about.Years))],
        AboutWords about => [new("text", about.Text)],
        _ => memory.Story is { } story ? [new("title", new StoryTitle(story))] : [],
    };
}
