using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Fight;

public enum FoeModGroup
{
    /// <summary>On an elite or a boss alone, with stars: the more, the stronger.</summary>
    Starred,
    /// <summary>On every foe of a hard quest. A battle item answers it.</summary>
    Counter,
    /// <summary>On every foe of a nightmare quest, beside the other. An item makes it weaker.</summary>
    Elite,
    /// <summary>On every foe of the quests a company begins with (D-1103 point 4408). It helps the squad, so nothing answers it.</summary>
    Easier,
}

/// <summary>What sets foes apart from plain ones.</summary>
/// <param name="Does">With stars, each size is a share of what the stars give.</param>
[Words("name", "flavor")]
public sealed record FoeMod(Key<FoeMod> Key, FoeModGroup Group, Seq<FoePart> Does) : IRow<FoeMod>;

/// <summary>One thing a mod does for the foes who have it.</summary>
public abstract record FoePart;

/// <param name="By">All of it: twice as much.</param>
public sealed record MoreHp(Share By) : FoePart;

/// <param name="By">Divides what they take: with all of it they take half.</param>
public sealed record TakesLess(Share By) : FoePart
{
    /// <summary>Only from the hits of these. None: from everything.</summary>
    public Seq<Key<Skill>> From { get; init; } = [];
}

/// <param name="By">All of it: twice as hard. Below nothing: less.</param>
public sealed record HitsMore(Share By) : FoePart
{
    /// <summary>And they hit with fire, frost ...</summary>
    public Key<DamageKind>? With { get; init; }
}

/// <param name="By">All of it: twice as often.</param>
public sealed record ActsFaster(Share By) : FoePart;

/// <param name="Size">Of the hit, paid over the next three seconds.</param>
public sealed record Poisons(Share Size) : FoePart;

/// <param name="Hp">With so much of it.</param>
public sealed record RisesOnce(Share Hp) : FoePart;

/// <param name="Size">Of what one of the squad does on average, all the time.</param>
public sealed record Regenerates(Share Size) : FoePart;

/// <param name="Size">Of the damage the foes do. It heals their most hurt, and grows with what the squad is expected to have at that level.</param>
public sealed record DrinksLife(Share Size) : FoePart;

/// <summary>Whoever hits them so is hurt by it.</summary>
/// <param name="Size">Of what that foe hits for.</param>
public sealed record HurtsBack(Share Size, Seq<Key<Skill>> From) : FoePart;

/// <summary>At the start the squad is slow.</summary>
/// <param name="Speed">Of its usual one.</param>
/// <param name="Seconds">So long; with a boss longer.</param>
public sealed record Ambushes(Share Speed, int Seconds, int SecondsWithBoss) : FoePart;

// What battle items do in a fight.

/// <summary>For the whole squad, whether or not who carries it still stands: the foes' mod is gone, or only this is left of it.</summary>
public sealed record Answers(Key<FoeMod> Mod) : BattlePart
{
    public Seq<FoePart> Leaves { get; init; } = [];
    /// <summary>How hard the squad then hits.</summary>
    public Share SquadHits { get; init; } = Share.All;
}

/// <summary>Thrown at the start, and again and again. It hits every foe.</summary>
/// <param name="Size">Of what the squad does in that time.</param>
/// <param name="WhereAnswered">How much more on foes who had the mod it answers.</param>
public sealed record ThrowsBombs(Key<DamageKind> Damage, Share Size, int EverySeconds, Share WhereAnswered) : BattlePart;

/// <summary>For who carries it.</summary>
public sealed record Raises(Seq<BonusRow> Bonuses) : BattlePart;

/// <summary>Once a quest.</summary>
/// <param name="Below">As soon as they have less HP than that.</param>
public sealed record HealsOnce(Share Below, Share Hp) : BattlePart;

/// <summary>Once a quest: instead of falling, and without a wound.</summary>
public sealed record StandsUpOnce(Share Hp) : BattlePart;
