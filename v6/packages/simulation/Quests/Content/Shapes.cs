using Misfits.Core;
using Misfits.Finds;
using Misfits.Items;

namespace Misfits.Quests;

/// <summary>What a quest of a difficulty is like. It has the difficulty's key.</summary>
/// <param name="Pays">So many times what the squad's work of a week is worth.</param>
/// <param name="Gold">So much of it in gold. The rest is loot.</param>
/// <param name="Size">So many go.</param>
/// <param name="Fights">All as likely.</param>
/// <param name="Checks">All as likely. The first guards the prize, the others are hazards.</param>
/// <param name="Elites">Among the foes of a fight that isn't the last there is an elite so often.</param>
/// <param name="Pack">The tiers of the battle items a squad is expected to take along.</param>
/// <param name="Hazards">How big a hazard is: of all it does and takes.</param>
/// <param name="Weeks">So long it stands.</param>
public sealed record QuestShape(
    Key<QuestShape> Key,
    [property: FromBalance] Share Pays,
    [property: FromBalance] Share Gold,
    int Size,
    Seq<int> Fights,
    Seq<int> Checks,
    Share Elites,
    Seq<int> Pack,
    AnyShare Hazards,
    int Weeks) : IRow<QuestShape>
{
    /// <summary>Until the company is big enough. None: always the same.</summary>
    public int? SizeAtFirst { get; init; }
    public int LeastLevel { get; init; } = 1;
    /// <summary>All its foes have one mod of each of these groups.</summary>
    public Seq<Fight.FoeModGroup> Mods { get; init; } = [];
    /// <summary>One of its hazards can end the quest.</summary>
    public bool HasGates { get; init; }
}

/// <summary>How likely somebody passes a check.</summary>
/// <param name="AtItsLevel">Whoever is of the quest's level.</param>
/// <param name="EachLevelMore">For each time that level more, or less.</param>
public sealed record CheckNumbers(Share AtItsLevel, Share EachLevelMore, Share Least, Share Most);

/// <summary>How quests are dealt, and what holds on the way.</summary>
/// <param name="Cards">On a board, before the War Room adds to it.</param>
/// <param name="BigFrom">Once so much manpower was at work, the company is big enough for bigger easy quests.</param>
/// <param name="PeoplesOften">A people of the map is the enemy so often beside any other.</param>
/// <param name="Chance">The quest's own: its foes and what it pays are so much more or less.</param>
/// <param name="PrizeMost">What is worth more than so much of the quest is no prize.</param>
/// <param name="AlwaysPrizeFrom">But from here on it always is one.</param>
/// <param name="PrizeGold">The prize where there is no loot.</param>
/// <param name="Gates">So many hazards end the quest, where they can.</param>
/// <param name="Wounds">And so many wound whoever fails.</param>
/// <param name="AskedSkill">A skill the client leans to weighs so many times as much.</param>
/// <param name="OddAsks">How often a check of an odd quest asks for the skill it needs.</param>
/// <param name="Friend">So much harder hits whoever has a friend in the squad.</param>
/// <param name="Rival">And whoever wants to show a rival.</param>
/// <param name="Trying">How a chance is found.</param>
/// <param name="Rest">So much of all their HP everybody gets back after a fight that is won.</param>
/// <param name="WoundsCost">Treating a wound costs at most so much of what the quest is worth beyond the squad's work.</param>
/// <param name="CanBeWanted">What the player can tell the War Room to look for, or not to.</param>
public sealed record QuestNumbers(
    Key<QuestNumbers> Key,
    Amount Cards,
    Amount BigFrom,
    Share PeoplesOften,
    AnyShare Chance,
    Share PrizeMost,
    Key<Rarity> AlwaysPrizeFrom,
    Share PrizeGold,
    Share Gates,
    Share Wounds,
    int AskedSkill,
    Share OddAsks,
    CheckNumbers Check,
    TryingNumbers Trying,
    Share Friend,
    Share Rival,
    Share Rest,
    Share WoundsCost,
    Seq<Key<LootRow>> CanBeWanted) : IRow<QuestNumbers>;

/// <summary>How the chance of a quest is found: first without luck, and only where that doesn't tell, by trying it.</summary>
/// <param name="Safe">Won even against foes who hit so many times as hard, it is sure.</param>
/// <param name="Hopeless">Lost even against foes who hit only so hard, there is no hope.</param>
/// <param name="FirstRuns">So often it is tried at first.</param>
/// <param name="Runs">And so often in all, unless the first all went the same way.</param>
/// <param name="Candidates">So many of the best are looked at for a squad, and besides them the best at each check.</param>
public sealed record TryingNumbers(Share Safe, Share Hopeless, int FirstRuns, int Runs, int Candidates);
