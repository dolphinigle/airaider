using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>How people get better, and what their attributes are worth.</summary>
/// <param name="LevelsAtNoStar">A skill rises easily up to this level and a few more for its stars. With all five stars nothing holds it.</param>
/// <param name="XpToRise">From level 1 to 2, from 2 to 3 ...</param>
/// <param name="HarderEachLevel">After the last of those each level takes so many times what the one before took.</param>
/// <param name="WeeksToRise">So long somebody works for a level: at level 1, 2 ... From the last one on it stays so.</param>
/// <param name="PastStars">What is left of XP in the first level its stars don't carry, in the second ... and in all after the last.</param>
/// <param name="HeadroomFrom">So many levels below what they could reach, and work teaches more.</param>
/// <param name="HeadroomTimes">So many times as much.</param>
/// <param name="OrdinaryAttribute">It changes nothing. More helps, less hinders.</param>
/// <param name="SkillEach">What each point more of its own attribute gives a skill.</param>
/// <param name="Hp">Of somebody of level 1.</param>
public sealed record GrowthNumbers(
    Key<GrowthNumbers> Key,
    int LevelsAtNoStar,
    int LevelsPerHalfStar,
    [property: FromBalance] Seq<int> XpToRise,
    int HarderEachLevel,
    [property: FromBalance] Seq<Amount> WeeksToRise,
    Seq<Share> PastStars,
    int HeadroomFrom,
    int HeadroomTimes,
    Amount OrdinaryAttribute,
    Share SkillEach,
    Amount Hp,
    Share HpEachLevel) : IRow<GrowthNumbers>
{
    /// <summary>What somebody of this level has whose Constitution is ordinary.</summary>
    public Amount HpAt(int level) => Hp * (Share.All + HpEachLevel * (level - 1));
}

/// <param name="Most">With so many somebody is laid up, and gets no more.</param>
/// <param name="EachHalfStar">Taken from the wound's attribute.</param>
/// <param name="Least">No wound brings an attribute below it.</param>
/// <param name="Fees">What it costs to have one treated, and what it is worth.</param>
public sealed record WoundNumbers(Key<WoundNumbers> Key, int Most, Amount EachHalfStar, Amount Least, [property: FromBalance] ImmutableSortedDictionary<Star, Amount> Fees) : IRow<WoundNumbers>;
