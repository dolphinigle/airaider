using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;

namespace Misfits.Work;

/// <summary>It has tiles, each for a good, or for a faction's favour.</summary>
public sealed record MakesGoods : Ability
{
    /// <summary>The player says from the first tile on what it makes.</summary>
    public bool StartsEmpty { get; init; }
}

/// <summary>What is done here keeps the thralls in hand.</summary>
public sealed record GivesControl : Ability;

/// <summary>Whoever lies here loses a wound a week, for its fee.</summary>
public sealed record Heals : Ability;

/// <summary>One way to make something in a building. There may be several; the building takes the first whose goods are there.</summary>
/// <param name="From">What it is made of.</param>
/// <param name="Order">Its turn among the ways to make the same in the same building.</param>
/// <param name="Takes">How much of each it takes to make one, in the order of From.</param>
/// <param name="Work">How much of a week's work of somebody of level 1 it takes to make one.</param>
public sealed record Recipe(Key<Recipe> Key, Key<BuildingKind> Building, Holding Makes, Seq<Key<Good>> From, int Order, [property: FromBalance] Seq<Share> Takes, [property: FromBalance] Share Work) : IRow<Recipe>
{
    /// <summary>None: the building makes it from the day it stands.</summary>
    public Key<UpgradeKind>? UnlockedBy { get; init; }
    public Seq<Key<Season>> NotIn { get; init; } = [];
}

/// <param name="Manpower">How many mercs can be at work, before Prestige and difficulty.</param>
/// <param name="Least">What anybody gets done in a week, however little they can.</param>
/// <param name="EachLevel">What every level above the first adds.</param>
/// <param name="LevelForTier">The level a good of the first tier asks for, of the second, and so on.</param>
/// <param name="HighestPriority">The lowest is 1.</param>
/// <param name="Expected">The Effectiveness a building where nobody works should have when the world is of level 1, 2 ... Past its end it stays.</param>
public sealed record WorkNumbers(Key<WorkNumbers> Key, Amount Manpower, Amount MercTakes, Amount ThrallTakes, Amount Least, Amount EachLevel, Seq<int> LevelForTier, Seq<ToggleStep> Toggles, int HighestPriority, [property: FromBalance] Seq<Share> Expected) : IRow<WorkNumbers>;

/// <summary>What a toggle does at one of its steps.</summary>
/// <param name="Takes">Goods worth so much of the work it helps.</param>
/// <param name="Gives">So much more Effectiveness.</param>
public sealed record ToggleStep(int Step, Share Takes, Share Gives);
