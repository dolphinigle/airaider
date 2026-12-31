using System.Collections.Immutable;
using Misfits.Core;

namespace Misfits.Units;

/// <summary>How new people turn out. A table says of each thing how often it comes, beside the others.</summary>
/// <param name="Attributes">Whole points; then a few tenths less or more are thrown, up to these two.</param>
/// <param name="StarredSkills">How many skills somebody has with stars, those for fighting among them.</param>
/// <param name="Stars">Of one skill. Where something is promised, the lower ones fall away.</param>
/// <param name="Stronger">How often a trait that has a stronger one comes as that.</param>
/// <param name="Short">The trait of those whose look is among the shortest of their people and gender.</param>
/// <param name="Tall">And among the tallest.</param>
/// <param name="Mods">On an attack, by its star.</param>
/// <param name="Stories">How many life stories are written for each kind of person.</param>
/// <param name="LongestName">Letters of given and family name together.</param>
/// <param name="MostLines">So many the player may write for one moment.</param>
/// <param name="LongestLine">Letters.</param>
/// <param name="NewForWeeks">So long somebody is new here.</param>
/// <param name="FromAi">What the AI is offered and told, when it writes about somebody.</param>
public sealed record UnitNumbers(
    Key<UnitNumbers> Key,
    ImmutableSortedDictionary<Amount, int> Attributes,
    int TenthsLess,
    int TenthsMore,
    ImmutableSortedDictionary<int, int> StarredSkills,
    ImmutableSortedDictionary<int, int> CombatSkills,
    ImmutableSortedDictionary<Star, int> Stars,
    BackgroundOdds Background,
    Seq<TraitOdds> Traits,
    Share Stronger,
    Key<Trait> Short,
    Key<Trait> Tall,
    ImmutableSortedDictionary<Star, ImmutableSortedDictionary<int, int>> Mods,
    int Stories,
    int LongestName,
    int MostLines,
    int LongestLine,
    int NewForWeeks,
    AiNumbers FromAi) : IRow<UnitNumbers>;

/// <param name="Backgrounds">Of so many it may pick one, for somebody nobody has seen yet. The first of them is the one that was dealt.</param>
/// <param name="Archetypes">Of so many, one or two.</param>
/// <param name="Attacks">Of so many, one.</param>
/// <param name="BestSkills">So many it is told of.</param>
/// <param name="LongestLine">Letters. The player's own may be longer.</param>
/// <param name="LongestVoiceWish">Letters in which the player says what a voice should be like.</param>
public sealed record AiNumbers(int Backgrounds, int Archetypes, int Attacks, int BestSkills, int LongestLine, int LongestVoiceWish);

/// <param name="Skills">So many of the best skills it may go with.</param>
/// <param name="HalfStars">So far below the best a skill may be to count among them.</param>
/// <param name="SuitsTwo">How much oftener one comes that goes with two of them.</param>
/// <param name="SuitsNone">How often it goes with none of them.</param>
public sealed record BackgroundOdds(int Skills, int HalfStars, int SuitsTwo, Share SuitsNone);

/// <summary>How many traits of these groups somebody gets.</summary>
public sealed record TraitOdds(Seq<TraitGroup> Groups, ImmutableSortedDictionary<int, int> HowMany)
{
    public int Most => HowMany.Keys.Last();
}

/// <summary>How sure a promise about somebody new is: guaranteed, probably, maybe.</summary>
[Words("name")]
public sealed record Strength(Key<Strength> Key, Share Chance) : IRow<Strength>;

/// <summary>How common the player wants an orientation to be: from almost none to extreme.</summary>
/// <param name="Weight">What its share counts for, beside the others.</param>
[Words("name")]
public sealed record Commonness(Key<Commonness> Key, int Order, int Weight) : IRow<Commonness>
{
    /// <summary>As the game has it, unless the player says otherwise.</summary>
    public bool IsDefault { get; init; }
}
