using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>The numbers of every fight. Times are in milliseconds.</summary>
/// <param name="Damage">What somebody of level 1 does in a second.</param>
/// <param name="DamageEachLevel">What every level above the first adds.</param>
/// <param name="Improvised">What is left of all somebody does who has no skill for fighting.</param>
/// <param name="Cooldown">From one act to the next.</param>
/// <param name="Slow">So much of it with a slow move.</param>
/// <param name="Opening">So much of it, at most, before the first act: all of it for ours, by chance for a foe.</param>
/// <param name="Critical">What a critical hit does of a usual one.</param>
/// <param name="Places">For each class, what it does more or less at the front, behind it, and at the back.</param>
/// <param name="DamageOf">What a class hits with when the attack has no element of its own.</param>
/// <param name="HelpsItselfOnly">No one of ours can help somebody of this class.</param>
/// <param name="HurtsFor">Whole seconds in which poison and burning are paid.</param>
/// <param name="HarderFrom">From then on foes hit harder every second.</param>
/// <param name="End">Who still stands then has lost.</param>
/// <param name="Beat">Nothing happens between two of these.</param>
/// <param name="BigBlow">Of the HP of who is struck.</param>
public sealed record FightNumbers(
    Key<FightNumbers> Key,
    Amount Damage,
    Share DamageEachLevel,
    Share Improvised,
    Time Cooldown,
    Share Slow,
    Share Quick,
    Share Opening,
    Share CriticalChance,
    Share Critical,
    Share Weak,
    Share Resisted,
    ImmutableSortedDictionary<Key<Skill>, Seq<Share>> Places,
    ImmutableSortedDictionary<Key<Skill>, Key<DamageKind>> DamageOf,
    Key<Skill> HelpsItselfOnly,
    int HurtsFor,
    Time HarderFrom,
    Time HarderFromWithBoss,
    Share HarderEachSecond,
    Time End,
    Time Beat,
    Amount LeastHit,
    Share BigBlow,
    Share MediumBlow) : IRow<FightNumbers>
{
    /// <summary>What somebody whose skill works at this level does in a second.</summary>
    public Amount DamageAt(Share level) => Damage * (Share.All + DamageEachLevel * (level - Share.All));

    /// <summary>From one act with this move to the next, before its mods.</summary>
    public Time CooldownOf(Move move) => Cooldown * move.Speed switch { Speed.Slow => Slow, Speed.Quick => Quick, _ => Share.All };
}
