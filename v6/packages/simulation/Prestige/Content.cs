using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Prestige;

/// <summary>It gives this much by standing there, whoever works elsewhere.</summary>
public sealed record GivesPrestige(Seq<Amount> ByTier) : Ability;

/// <summary>What is done here is Prestige; and the more there is of what it counts, the better it works.</summary>
public sealed record EarnsPrestige(Measure Counts) : Ability;

/// <summary>By what the own bonus of a building that earns Prestige is measured: each goes by something else.</summary>
public enum Measure { Epithets, EnemiesBeaten, PlacesWon, CuriosMet, GoodsMade, Blueprints, TraitsMet, ItemsGained, PrestigeInUse, MoraleOrTerror }

public sealed record TierOfBuilding(Key<BuildingKind> Building, int Tier);

/// <summary>A step of the ladder. It is paid once, when there is so much Prestige for the first time.</summary>
/// <param name="Manpower">On top of that of all before it, for as long as it is reached.</param>
public sealed record Rung(Key<Rung> Key, [property: FromBalance] Amount At, [property: FromBalance] Amount Manpower, [property: FromBalance] Seq<Effect> Gives) : IRow<Rung>
{
    /// <summary>Until then a new company can't build these. It stays so when Prestige falls again.</summary>
    public Seq<Key<BuildingKind>> Opens { get; init; } = [];
    /// <summary>Until then the fort stays as large as it was founded: no new place, and no further room of a building.</summary>
    public bool LetsTheFortGrow { get; init; }
    /// <summary>Until then these buildings can't be raised so high (D-1103 point 4702). It stays so, too.</summary>
    public Seq<TierOfBuilding> OpensTiers { get; init; } = [];
    /// <summary>From then on the player's own person may choose a Love Interest, in this company and in every later one (D-1103 point 4711).</summary>
    public bool OpensCourting { get; init; }
    /// <summary>Whoever it brings is of the people of the country our fort stands in.</summary>
    public bool IsOfOurCountry { get; init; }
}

/// <summary>How well known the company is: Unknown, Obscure, Noticed.</summary>
/// <param name="Order">0: nobody has heard of us. From 1 on it is the level of the world, too.</param>
[Words("name")]
public sealed record Tier(Key<Tier> Key, int Order) : IRow<Tier>
{
    /// <summary>The rung it begins with, whose reward comes with the tier's event. None: everybody begins here.</summary>
    public Key<Rung>? From { get; init; }
}

/// <param name="ForWork">For a whole week's work of one beginner.</param>
/// <param name="OwnBonus">On the Effectiveness of a building, once there is all of what it counts.</param>
/// <param name="EpithetsForAll">So many different ones are all. Of the rest there are as many as the game has.</param>
/// <param name="GraceWeeks">So many weeks with too little Prestige cost nothing.</param>
/// <param name="GraceBackEvery">One of them comes back in each week whose number can be divided by it.</param>
public sealed record PrestigeNumbers(Key<PrestigeNumbers> Key, [property: FromBalance] Amount ForWork, [property: FromBalance] Share OwnBonus, int EpithetsForAll, int GraceWeeks, int GraceBackEvery) : IRow<PrestigeNumbers>;
