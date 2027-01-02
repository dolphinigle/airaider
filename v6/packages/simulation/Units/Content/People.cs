using Misfits.Core;

namespace Misfits.Units;

public enum Gender { Man, Woman }

/// <param name="Weight">How often somebody new is one of them, beside the others.</param>
[Words("name", "flavor", "women", "men", MayHave = ["woman"])]
public sealed record People(Key<People> Key, int Weight) : IRow<People>
{
    public Seq<BonusRow> Bonuses { get; init; } = [];
    /// <summary>How the AI is told, where the name alone says too little.</summary>
    public string? About { get; init; }
}

public enum TraitGroup { Body, Looks, Height, Mark, Personality, Mood, Orientation }

[Words("name", "flavor", MayHave = ["woman", "at-work"])]
public sealed record Trait(Key<Trait> Key, TraitGroup Group) : IRow<Trait>
{
    public Seq<BonusRow> Bonuses { get; init; } = [];
    /// <summary>Nobody has both.</summary>
    public Key<Trait>? Opposite { get; init; }
    /// <summary>The stronger one that sometimes comes in its place: very handsome.</summary>
    public Key<Trait>? Stronger { get; init; }
    /// <summary>How often it is dealt, where the traits of a group don't come equally often.</summary>
    public int Weight { get; init; } = 1;
    /// <summary>Life gave it to them, so no child has it from a parent.</summary>
    public bool IsNotInherited { get; init; }
}

/// <summary>What somebody was before.</summary>
/// <param name="Suits">The skills it goes with.</param>
[Words("name", "about", MayHave = ["woman"])]
public sealed record Background(Key<Background> Key, Seq<Key<Skill>> Suits, Seq<BonusRow> Bonuses) : IRow<Background>
{
    public Seq<Key<Style>> Styles { get; init; } = [];
    /// <summary>All the trades it stands for.</summary>
    public string? Covers { get; init; }
}

/// <summary>What a stranger sees first. It belongs to the look and changes no number.</summary>
[Words("name")]
public sealed record Body(Key<Body> Key) : IRow<Body>
{
    /// <summary>For whoever draws: one for each gender that can have it.</summary>
    public string? OfMan { get; init; }
    public string? OfWoman { get; init; }

    public bool Fits(Gender gender) => (gender == Gender.Man ? OfMan : OfWoman) is not null;
}
