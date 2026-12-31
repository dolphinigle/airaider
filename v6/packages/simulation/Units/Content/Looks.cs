using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>A person as they are drawn. Who has a look keeps it; one that was released is never taken out.</summary>
/// <param name="For">Merc or Thrall: mercs have their looks, captives and thralls theirs.</param>
/// <param name="Height">In centimetres.</param>
/// <param name="Colours">The three of their clothes, for the player's own changes and for the AI.</param>
[Words("line")]
public sealed record Look(Key<Look> Key, Key<People> People, Gender Gender, Standing For, Key<Background> Background, Key<Body> Body, int Height, Seq<string> Colours, LookSounds Sounds) : IRow<Look>
{
    /// <summary>What they are drawn doing: a skill that isn't for fighting, or a style.</summary>
    public Key<Skill>? Skill { get; init; }
    public Key<Style>? Style { get; init; }
    /// <summary>Where a human face comes from. The name follows it.</summary>
    public Key<Heritage>? Heritage { get; init; }
    /// <summary>Which mercs of its group get it, and which captives and thralls.</summary>
    public Seq<Key<Archetype>> Archetypes { get; init; } = [];
    public Seq<Key<Disposition>> Dispositions { get; init; } = [];

    internal const int ManyColours = 3;

    /// <summary>Written #4b4fa8.</summary>
    internal static bool IsColour(string code) => code is ['#', .. { Length: 6 } digits] && digits.All(char.IsAsciiHexDigitLower);

    public LookGroup Group => new(People, Gender, For, Skill, Style);
}

/// <summary>Those whose looks one chooses between.</summary>
public readonly record struct LookGroup(Key<People> People, Gender Gender, Standing For, Key<Skill>? Skill, Key<Style>? Style)
{
    /// <summary>Whoever fights is drawn fighting, everybody else at their main skill.</summary>
    internal static LookGroup Of(Inborn who, Standing madeAs, Key<Skill> main, Key<Style>? style) =>
        new(who.People, who.Gender, madeAs == Standing.Merc ? Standing.Merc : Standing.Thrall, style is null ? main : null, style);
}

/// <summary>How well each look of a group suits everybody who can be of it: a digit from 0 to 4 for each look, in their order. For a background that was asked for.</summary>
public sealed record LookGrades(Key<LookGrades> Key, Seq<Key<Look>> Looks) : IRow<LookGrades>
{
    public ImmutableSortedDictionary<Key<Archetype>, string> Archetypes { get; init; } = ImmutableSortedDictionary<Key<Archetype>, string>.Empty;
    public ImmutableSortedDictionary<Key<Disposition>, string> Dispositions { get; init; } = ImmutableSortedDictionary<Key<Disposition>, string>.Empty;
}

/// <summary>How tall the looks of a people and gender are, in centimetres. The bottom fifth is Short, the top fifth Tall.</summary>
public sealed record Heights(Key<Heights> Key, Key<People> People, Gender Gender, int Lowest, int ShortUpTo, int TallFrom, int Highest) : IRow<Heights>;

/// <summary>Where a human face comes from, and the lists its name is taken from.</summary>
public sealed record Heritage(Key<Heritage> Key, Key<People> People, Seq<Key<NameList>> Lists) : IRow<Heritage>;

public static class Looks
{
    /// <summary>The looks somebody can have, by their key.</summary>
    public static readonly Index<LookGroup, Look> Of = new("looks by group", reading => reading.Defs<Look>(), look => look.Group);
}
