using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>What comes from quests of one difficulty. Its key is the difficulty's.</summary>
/// <param name="Gold">So surely a draw is gold and nothing else.</param>
/// <param name="Rarities">Otherwise how often each comes. What isn't named never does.</param>
/// <param name="Throws">The star of somebody from there, if their level were 1, is the best of so many throws.</param>
/// <param name="Most">They have no more stars than this.</param>
/// <param name="ChestFrom">People in a chest that comes from no quest are as from here, if it has so many stars.</param>
public sealed record LootOdds(Key<LootOdds> Key, Share Gold, ImmutableSortedDictionary<Key<Rarity>, int> Rarities, [property: FromBalance] Share Throws, Star Most, Star ChestFrom) : IRow<LootOdds>
{
    /// <summary>Added to the best throw.</summary>
    public int MoreHalfStars { get; init; }
}

/// <summary>What else the Prestige ladder promises about somebody of so many stars.</summary>
/// <param name="From">With so many stars, up to the next row.</param>
/// <param name="HowMany">And how often.</param>
/// <param name="Stars">Of a promised skill.</param>
public sealed record MoreLeans(Key<MoreLeans> Key, Star From, ImmutableSortedDictionary<int, int> HowMany, ImmutableSortedDictionary<Key<Strength>, int> Strengths, ImmutableSortedDictionary<Star, int> Stars) : IRow<MoreLeans>;

/// <param name="Varies">What is left of a budget, before each draw.</param>
/// <param name="MostThings">A pull brings no more, and the rest in gold.</param>
/// <param name="UnitCosts">Somebody under a cover takes so much of a budget, whatever their star.</param>
/// <param name="UnitWorths">What somebody unopened is worth, with 1 star, 1½ ... It is less than a good captive sells for.</param>
/// <param name="LeastStar">Whoever comes from a quest has at least so many.</param>
/// <param name="OneThrow">How often each star comes in one throw.</param>
/// <param name="OrdinaryWork">What somebody ordinary of level 1, 2 ... gets done in a week.</param>
/// <param name="TiersFrom">The level from which goods are of the first tier, of the second ...</param>
/// <param name="RelicWorths">Of one that isn't won in a pull, at level 1, 2 ...</param>
/// <param name="ChestWorths">The same, with 1 to 5 whole stars.</param>
/// <param name="ChestPictures">There are so many of each star.</param>
/// <param name="PromisedFrom">Somebody with so many stars surely has a skill of at least as many.</param>
/// <param name="Sure">How sure that is.</param>
/// <param name="AskedSkill">How sure is the skill that a notice asks for.</param>
/// <param name="AboutSkill">So many of the further promises are about a skill,</param>
/// <param name="AboutFighting">and of those so many about one for fighting.</param>
/// <param name="AboutElse">What the others are about, and how often.</param>
/// <param name="AtOnce">So many can be opened together.</param>
/// <param name="WaitWeeks">With the one in which they were opened.</param>
/// <param name="RareUnopened">A find of so many stars is worth a word when it comes,</param>
/// <param name="RareOpened">and whoever or whatever has so many when it is opened.</param>
public sealed record FindNumbers(
    Key<FindNumbers> Key,
    AnyShare Varies,
    int MostThings,
    Amount UnitCosts,
    [property: FromBalance] Seq<Amount> UnitWorths,
    Star LeastStar,
    [property: FromBalance] ImmutableSortedDictionary<Star, int> OneThrow,
    [property: FromBalance] Seq<Amount> OrdinaryWork,
    Seq<int> TiersFrom,
    [property: FromBalance] Seq<Amount> RelicWorths,
    [property: FromBalance] Seq<Amount> ChestWorths,
    int ChestPictures,
    Star PromisedFrom,
    Key<Strength> Sure,
    Key<Strength> AskedSkill,
    Share AboutSkill,
    Share AboutFighting,
    ImmutableSortedDictionary<LeanAbout, int> AboutElse,
    int AtOnce,
    int WaitWeeks,
    Star RareUnopened,
    Star RareOpened) : IRow<FindNumbers>;

public enum LeanAbout { People, Gender, Body }
