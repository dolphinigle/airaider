using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Relics;

/// <summary>Relics can be given to people, and all of them are the stronger the higher the building.</summary>
public sealed record OpensRelics : Ability;

/// <summary>Two relics can be made into one.</summary>
public sealed record CombinesRelics : Ability;

/// <summary>What a relic does for who carries it.</summary>
/// <param name="OpensAt">How valuable a relic must be to have it, in the stars of its Value.</param>
/// <param name="Bonuses">For each star the relic has it at.</param>
public sealed record RelicEffect(Key<RelicEffect> Key, int OpensAt, [property: FromBalance] Seq<BonusRow> Bonuses) : IRow<RelicEffect>, IWorded
{
    /// <summary>How often it comes beside the others.</summary>
    public Share Weight { get; init; } = Share.All;

    /// <summary>For whom it does anything, said of A, who carries it. For all others it is as if it weren't there.</summary>
    public Seq<Condition> Serves { get; init; } = [];

    /// <summary>One that raises a single skill, building or attribute is called what that is called.</summary>
    public IEnumerable<string> Words => Bonuses.Any(bonus => bonus.Of is not null) ? [] : ["name"];
}

/// <summary>What kind of thing a relic is, for whoever asks for one ("a firearm"). The player reads it only there.</summary>
[Words("name")]
public sealed record RelicTag(Key<RelicTag> Key) : IRow<RelicTag>;

/// <summary>One finished thing, with a name, a story and a picture, which is called as its key. A relic is a thing of its strongest effect.</summary>
/// <param name="Star">For relics whose strongest effect has these stars, whole ones.</param>
[Words("name", "kind", "story")]
public sealed record RelicThing(Key<RelicThing> Key, Key<RelicEffect> Effect, int Star, Key<RelicTag> Tag) : IRow<RelicThing>;

/// <param name="Places">So many effects it can have.</param>
/// <param name="Values">In gold: from the first on it is worth one star, from the second on two ... A lesser one counts as one star.</param>
/// <param name="HowMany">How often one of so many stars comes with one effect, with two, with three.</param>
/// <param name="Above">How often an effect has more stars than the relic, up to one more.</param>
/// <param name="Price">Of one with a single star, before its value.</param>
/// <param name="SellShare">Of the price.</param>
public sealed record RelicNumbers(
    Key<RelicNumbers> Key,
    int Places,
    [property: FromBalance] Seq<Amount> Values,
    ImmutableSortedDictionary<Star, Seq<int>> HowMany,
    Share Above,
    Amount Price,
    Amount PriceEachStar,
    Share SellShare) : IRow<RelicNumbers>;
