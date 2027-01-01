using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Finds;

public enum FindKind { Recruit, Captive, Relic, Chest }

/// <summary>Where a find comes from.</summary>
/// <param name="Says">"The Old Mill", "the Inn", "a gift of the Elves": the card says it, and whoever is found keeps it.</param>
/// <param name="WeWereThere">When a captive was caught, or a recruit met: then their life story needn't tell how. Every new source has to say.</param>
public sealed record Source(Line Says, bool WeWereThere)
{
    /// <summary>The Recruiter, or the squad.</summary>
    public Seq<Id<Unit>> BroughtBy { get; init; } = [];
    /// <summary>The one that looked for them. What only its own notice asks goes for them.</summary>
    public Key<BuildingKind>? Building { get; init; }
    /// <summary>The key of the faction that gave it. Factions knows the finds and not they the factions.</summary>
    public string? Giver { get; init; }
}

/// <summary>Something wanted under a cover.</summary>
public sealed record NewFind(FindKind Kind, Star Star)
{
    /// <summary>Of a relic or a chest. None: what one of such a level or star is worth.</summary>
    public Amount? Worth { get; init; }
    /// <summary>Of where it was found. Relics and chests go by it.</summary>
    public int Level { get; init; } = 1;
    /// <summary>What is in a chest comes as from here. None: by its stars.</summary>
    public Key<Difficulty>? WonAt { get; init; }
    /// <summary>What is promised about somebody, besides the skill that goes with their stars.</summary>
    public Seq<Lean> Leans { get; init; } = [];
    /// <summary>The skill that goes with their stars is one of these. None: any.</summary>
    public Seq<Key<Skill>> OneOf { get; init; } = [];
    /// <summary>What somebody is likelier to have been or to be like. Nobody is told.</summary>
    public Taste Taste { get; init; } = Taste.None;
    /// <summary>And more is dealt, as many as their stars deserve: the Prestige ladder's.</summary>
    public bool HasMoreLeans { get; init; }
}

/// <summary>One piece of loot.</summary>
/// <param name="Rarity">None: it is gold.</param>
public abstract record Loot(Key<Rarity>? Rarity);

/// <summary>Gold, goods, whatever there can be an amount of.</summary>
public sealed record HoldingLoot(Holding What, Amount HowMuch, Key<Rarity>? Rarity) : Loot(Rarity);

public sealed record ItemLoot(Item Item, Key<Rarity>? Rarity) : Loot(Rarity);

public sealed record CoveredLoot(NewFind Find, Key<Rarity>? Rarity) : Loot(Rarity);

/// <summary>A find written in content: an event's, a rung's. It is of the level of the world then.</summary>
/// <param name="WeWereThere">As of every source.</param>
public sealed record AddCovered(FindKind Kind, Star Star, bool WeWereThere) : Effect
{
    public Amount? Worth { get; init; }
    public Seq<Lean> Leans { get; init; } = [];
    /// <summary>As of every find.</summary>
    public Seq<Key<Skill>> OneOf { get; init; } = [];
    public bool HasMoreLeans { get; init; }
}
