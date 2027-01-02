using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>Something promised about somebody still to be made, and how sure it is.</summary>
public abstract record Lean(Key<Strength> Strength);

/// <param name="AtLeast">The star is thrown from there up.</param>
public sealed record SkillLean(Key<Strength> Strength, Key<Skill> Skill, Star AtLeast) : Lean(Strength);
public sealed record PeopleLean(Key<Strength> Strength, Key<People> People) : Lean(Strength);
public sealed record GenderLean(Key<Strength> Strength, Gender Gender) : Lean(Strength);
public sealed record TraitLean(Key<Strength> Strength, Key<Trait> Trait) : Lean(Strength);
public sealed record BackgroundLean(Key<Strength> Strength, Key<Background> Background) : Lean(Strength);

/// <summary>These come so many times as often as in others, where a trait or a background is thrown.</summary>
public sealed record Taste(Seq<Key<Trait>> Traits, Seq<Key<Background>> Backgrounds, int Times)
{
    public static readonly Taste None = new([], [], 1);

    internal int WeightOf(Key<Trait> trait) => Traits.Contains(trait) ? Times : 1;
    internal int WeightOf(Key<Background> background) => Backgrounds.Contains(background) ? Times : 1;
}

/// <summary>Somebody new is wanted.</summary>
/// <param name="As">Merc or Captive.</param>
/// <param name="From">Where they come from.</param>
public sealed record Order(Standing As, Line From)
{
    /// <summary>The player was there when we caught them, or when they were born, so their life story ends without telling it.</summary>
    public bool WeKnowTheRest { get; init; }
    /// <summary>The AI isn't asked for their words yet: whoever makes them says when (AskWords).</summary>
    public bool AsksNothing { get; init; }
    /// <summary>The player's own person.</summary>
    public bool IsYou { get; init; }
    public Seq<Lean> Leans { get; init; } = [];
    public Taste Taste { get; init; } = Taste.None;
}

/// <summary>What somebody is born with. All else about them follows from it.</summary>
/// <param name="Skills">Their stars.</param>
public sealed record Inborn(
    Gender Gender,
    Key<People> People,
    ImmutableSortedDictionary<Key<AttributeKind>, Amount> Attributes,
    ImmutableSortedDictionary<Key<Skill>, Star> Skills,
    Seq<Key<Trait>> Traits);

/// <summary>What they became, with what they were born with.</summary>
internal sealed record Grown
{
    public required Key<Skill> Main { get; init; }
    public required Key<Background> Background { get; init; }
    public required Attack Attack { get; init; }
    public required Key<Style>? OtherStyle { get; init; }
    public required Key<Archetype> Archetype { get; init; }
    public required Look Look { get; init; }
    public required FullName Name { get; init; }
    public required Key<NameList> NameList { get; init; }
    /// <summary>Which of the stories written for people like them, from 0.</summary>
    public required int Story { get; init; }
}

/// <summary>A child of two of ours: thrown at the birth, and made into a unit when they come home grown up.</summary>
public sealed record Ticket(Inborn Inborn, FullName Name, Key<NameList> NameList);
