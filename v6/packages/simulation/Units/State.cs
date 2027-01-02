using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

public sealed record FullName(string Given, string Family)
{
    /// <summary>Without the spaces a player leaves around it.</summary>
    public FullName Trimmed() => new(Given.Trim(), Family.Trim());
}

/// <summary>Who somebody is, and was. There is one row for everybody the game ever made, until nothing leads to them any more.</summary>
public sealed record Unit
{
    public required Id<Unit> Id { get; init; }
    public required Standing Standing { get; init; }
    /// <summary>Merc or Captive: what they were made to be. Their life story and their looks are of that kind.</summary>
    public required Standing MadeAs { get; init; }
    /// <summary>The player's own.</summary>
    public bool IsAvatar { get; init; }
    public required FullName Name { get; init; }
    /// <summary>Where the name comes from: made-up relatives get theirs from there too.</summary>
    public required Key<NameList> NameList { get; init; }
    /// <summary>Where they come from.</summary>
    public required Line From { get; init; }

    public required Key<People> People { get; init; }
    public required Gender Gender { get; init; }
    /// <summary>As they were thrown, before people, traits and wounds.</summary>
    public required ImmutableSortedDictionary<Key<AttributeKind>, Amount> Attributes { get; init; }
    public required Seq<Key<Trait>> Traits { get; init; }
    /// <summary>What they fight with, or what is made of them; the look shows it. It never changes.</summary>
    public required Key<Skill> MainSkill { get; init; }
    /// <summary>Of a second skill for fighting. They never fight with it.</summary>
    public Key<Style>? OtherStyle { get; init; }
    public required Key<Background> Background { get; init; }
    /// <summary>Which of the stories written for people like them is theirs, from 0.</summary>
    public required int Story { get; init; }
    /// <summary>What they were made with. Their life story is of it, whatever archetype the player gives them.</summary>
    public required Key<Archetype> FirstArchetype { get; init; }
    /// <summary>It says at its end why they look for a company, or who caught them. Not where the player was there: whom we caught, who was born here.</summary>
    public required bool HasStoryEnd { get; init; }
    /// <summary>One or two; the first leads.</summary>
    public required Seq<Key<Archetype>> Archetypes { get; init; }
    /// <summary>How a thrall bears it. Nobody else has one yet.</summary>
    public Key<Disposition>? Disposition { get; init; }
    public required Key<Look> Look { get; init; }
    public required Key<Body> Body { get; init; }
    /// <summary>In centimetres.</summary>
    public required int Height { get; init; }
    /// <summary>The one the player picked. None: that of who they are.</summary>
    public Key<Voice>? Voice { get; init; }

    /// <summary>The week their level last rose.</summary>
    public int? LevelRoseIn { get; init; }

    /// <summary>The week they came to us, as whatever they were then.</summary>
    public int? Joined { get; init; }
    /// <summary>The week they became what they are now. Coming back from retirement leaves it alone.</summary>
    public int? StandingSince { get; init; }
    public int? LeftIn { get; init; }
    public Departure? LeftBy { get; init; }
    /// <summary>The first week they are here again after retiring.</summary>
    public int? BackSince { get; init; }
    /// <summary>Spent retired, all together.</summary>
    public int WeeksAway { get; init; }
}

/// <param name="Xp">Towards the next level.</param>
public sealed record OwnSkill(Star Star, int Level, Amount Xp)
{
    public static OwnSkill New(Star star) => new(star, 1, Amount.Zero);
}

/// <summary>What somebody does in a fight. Everybody has one, dealt when they are made.</summary>
/// <param name="Class">The skill for fighting it is of, also when they don't have that skill.</param>
/// <param name="Star">It was dealt at.</param>
public sealed record Attack(Key<Skill> Class, Star Star, Key<Move> Move, Seq<Key<Mod>> Mods)
{
    /// <summary>None: they are no fighter, and make do.</summary>
    public Key<Style>? Style { get; init; }
    /// <summary>None: the damage of its class.</summary>
    public Key<DamageKind>? Element { get; init; }
    public Key<Passive>? Passive { get; init; }
    /// <summary>Thrown with it: which of all the names written for such attacks it has.</summary>
    public int Naming { get; init; }

    public bool IsImprovised => Style is null;
}

/// <summary>Who wrote something about somebody. What the player wrote nobody writes over.</summary>
public enum Writer { Ai, Player }

public sealed record WrittenText(string Says, Writer By);

public sealed record WrittenLines(Seq<string> Says, Writer By);

/// <summary>A colour as people call it and as it is drawn.</summary>
/// <param name="Name">Empty: nobody gave it one.</param>
/// <param name="Code">#4b4fa8.</param>
public sealed record NamedColour(string Name, string Code);

public sealed record WrittenColours(Seq<NamedColour> Are, Writer By);

/// <summary>What is written about one person alone. What isn't here is as the game has it for everybody like them.</summary>
public sealed record OwnWords(ImmutableSortedDictionary<Key<OwnText>, WrittenText> Texts, ImmutableSortedDictionary<Key<Moment>, WrittenLines> Lines)
{
    public static readonly OwnWords None = new(ImmutableSortedDictionary<Key<OwnText>, WrittenText>.Empty, ImmutableSortedDictionary<Key<Moment>, WrittenLines>.Empty);

    /// <summary>The three of their clothes. None: those of their look.</summary>
    public WrittenColours? Colours { get; init; }

    /// <summary>What is in the picture of a pose, by the pose, as the AI noted it for itself. It gets it back when it draws; nobody else reads it. A pose written anew has none.</summary>
    public ImmutableSortedDictionary<Key<OwnText>, string> InThePicture { get; init; } = ImmutableSortedDictionary<Key<OwnText>, string>.Empty;
}

/// <summary>What was drawn or recorded for one person alone.</summary>
/// <param name="Kept">The number of its file.</param>
/// <param name="Waiting">The new one, beside the old, until the player says which stays.</param>
public sealed record DrawnPiece(int? Kept, int? Waiting)
{
    /// <summary>The player went back to what the game has for them. The drawn one stays kept.</summary>
    public bool IsSetAside { get; init; }
}

/// <summary>Each by itself: a new portrait can stand beside the old figures.</summary>
public sealed record DrawnPieces
{
    public DrawnPiece? Portrait { get; init; }
    public DrawnPiece? Figures { get; init; }
    public DrawnPiece? Voice { get; init; }
}

/// <summary>What is heard of somebody's figures beside what their look brings.</summary>
/// <param name="Picked">By the player.</param>
/// <param name="Drawn">Of the figures drawn for them alone.</param>
/// <param name="Waiting">Of those that wait to be kept.</param>
/// <param name="Written">Of the poses as they are written now, not drawn yet.</param>
internal sealed record HeardFigures(OwnSounds Picked, OwnSounds Drawn, OwnSounds Waiting, OwnSounds Written)
{
    public static readonly HeardFigures None = new(new(), new(), new(), new());
}

/// <summary>How the attack goes that their figures show. None: nobody has said it.</summary>
/// <param name="Drawn">Of the figures drawn for them alone.</param>
/// <param name="Waiting">Of those that wait to be kept.</param>
/// <param name="Written">Of the pose as it is written now, not drawn yet.</param>
internal sealed record AttackSeenOf(AttackSeen? Drawn, AttackSeen? Waiting, AttackSeen? Written)
{
    public static readonly AttackSeenOf None = new(null, null, null);
}

/// <summary>The level somebody's Morale or Terror carries, and the one it will carry after this week. The module that counts them writes it.</summary>
internal sealed record Carried(int Now, int Next);

/// <summary>Who will be gone at the end of the week, and how.</summary>
internal sealed record Leaving(Departure By);

/// <summary>Everybody who is here now, by number. Nothing that is done each week walks over those who left.</summary>
internal sealed record Residents(Seq<Id<Unit>> All);

/// <summary>Every name this game has used, also of those who left and of people who never lived here.</summary>
/// <param name="Family">The one dealt longest ago stands first.</param>
internal sealed record UsedNames(Seq<string> Given, Seq<string> Family);

/// <summary>What the player wants of new people.</summary>
/// <param name="Orientations">Only those that aren't as common as the game has them.</param>
/// <param name="Shown">Who may be in the game's pictures, and whom a child can be.</param>
public sealed record PeopleSettings(ImmutableSortedDictionary<Key<Trait>, Key<Commonness>> Orientations, Seq<Gender> Shown);

internal static class UnitState
{
    public static readonly TablePen<Id<Unit>, Unit> Units = new("units", 1);
    public static readonly TablePen<Id<Unit>, ImmutableSortedDictionary<Key<Skill>, OwnSkill>> Skills = new("unit-skills", 1);
    public static readonly TablePen<Id<Unit>, Attack> Attacks = new("unit-attacks", 1);
    public static readonly TablePen<Id<Unit>, OwnWords> Words = new("unit-words", 1);
    public static readonly TablePen<Id<Unit>, HeardFigures> Sounds = new("unit-sounds", 1);
    public static readonly TablePen<Id<Unit>, AttackSeenOf> Seen = new("unit-attacks-seen", 1);
    public static readonly TablePen<Id<Unit>, DrawnPieces> Drawn = new("unit-drawn", 1);
    public static readonly TablePen<Id<Injury>, Injury> Injuries = new("injuries", 1);
    public static readonly TablePen<Id<Unit>, Carried> Carried = new("carried", 1);
    public static readonly TablePen<Id<Unit>, Leaving> Leaving = new("leaving", 1);
    public static readonly Pen<Residents> Residents = new("residents", 1, new(Seq<Id<Unit>>.Empty));
    public static readonly Pen<UsedNames> Names = new("used-names", 1, new([], []));
    public static readonly Pen<PeopleSettings> Settings = new("people-settings", 1, new(ImmutableSortedDictionary<Key<Trait>, Key<Commonness>>.Empty, [Gender.Man, Gender.Woman]));
}
