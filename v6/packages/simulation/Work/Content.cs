using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;

namespace Misfits.Work;

/// <summary>It has tiles, each for a good.</summary>
public sealed record MakesGoods : Ability;

/// <summary>What is done here keeps the thralls in hand.</summary>
public sealed record GivesControl : Ability;

/// <summary>Whoever lies here loses a wound a week, for its fee.</summary>
public sealed record Heals : Ability;

/// <summary>One way to make a good in a building. There may be several; the building takes the first whose goods are there.</summary>
/// <param name="From">What it is made of.</param>
/// <param name="Order">Its turn among the ways to make the same good in the same building.</param>
/// <param name="Takes">How much of each it takes to make one, in the order of From.</param>
/// <param name="Work">How much of a week's work of somebody of level 1 it takes to make one.</param>
public sealed record Recipe(Key<Recipe> Key, Key<BuildingKind> Building, Key<Good> Makes, Seq<Key<Good>> From, int Order, [property: FromBalance] Seq<Share> Takes, [property: FromBalance] Share Work) : IRow<Recipe>
{
    /// <summary>None: the building makes it from the day it stands.</summary>
    public Key<UpgradeKind>? UnlockedBy { get; init; }
    public Seq<Key<Season>> NotIn { get; init; } = [];
}

/// <param name="Manpower">How many mercs can be at work, before Prestige and difficulty.</param>
public sealed record WorkNumbers(Key<WorkNumbers> Key, Amount Manpower, Amount MercTakes, Amount ThrallTakes) : IRow<WorkNumbers>;
