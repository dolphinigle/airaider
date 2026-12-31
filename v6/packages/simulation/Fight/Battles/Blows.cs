using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>One thing that happens in a fight. All of them in order are the whole fight: nobody works out a second time what was hit, blocked or healed.</summary>
public abstract record Blow(Time At);

/// <param name="Bout">Who they are and what each brings along: with it whoever plays the fight again needs nothing else.</param>
/// <param name="All">Ours, then the foes.</param>
public sealed record Began(Time At, Bout Bout, Seq<Stood> All) : Blow(At);

/// <param name="MaxHp">With what the quest adds to a foe's.</param>
public sealed record Stood(Who Who, Amount Hp, Amount MaxHp);

/// <summary>An item takes the foes' mod away, or most of it.</summary>
public sealed record ModBroken(Time At, Who By, Key<BattleItem> With, Key<FoeMod> Mod, bool IsGone) : Blow(At);

/// <summary>Somebody's move, whom it strikes and what it does beside.</summary>
/// <param name="Struck">The first struck first.</param>
public sealed record Acted(Time At, Who By, Key<Move> Move, Key<DamageKind>? Element, bool IsCritical, Seq<Struck> Struck, Seq<Done> Does) : Blow(At);

public enum Match { Usual, Weak, Resisted }

/// <summary>How hard a blow is felt, for eye and ear.</summary>
public enum Force { Small, Medium, Big }

/// <param name="Blocked">A block took so much off.</param>
public sealed record Struck(Who Who, Amount Damage, Amount HpBefore, Amount HpAfter, Match Match, Amount Blocked, bool IsKill, Force Force);

/// <summary>What a move does beside its damage, to somebody.</summary>
public abstract record Done(Who To);
/// <summary>They act so much later.</summary>
public sealed record Pushed(Who To, Time By) : Done(To);
/// <summary>They act so much sooner.</summary>
public sealed record Hurried(Who To, Time By) : Done(To);
public sealed record Weakened(Who To, Share By, Time For) : Done(To);
public sealed record Marked(Who To, Share By, Time For) : Done(To);
public sealed record Strengthened(Who To, Share By, Time For) : Done(To);
/// <summary>It goes on hurting, whole seconds long.</summary>
public sealed record Poisoned(Who To, Amount InAll, int Seconds) : Done(To);
/// <summary>The next hit on them is so much smaller, before anything is blocked.</summary>
public sealed record Braced(Who To, Share By) : Done(To);
/// <summary>The next one who strikes them is struck back.</summary>
public sealed record Bristled(Who To) : Done(To);

public enum HealedBy { Move, Item, DrinkingLife, Regenerating }

public sealed record Healed(Time At, Who Who, HealedBy How, Amount Hp, Amount HpAfter) : Blow(At)
{
    /// <summary>None: it heals by itself.</summary>
    public Who? By { get; init; }
    public Key<BattleItem>? With { get; init; }
}

/// <summary>The next hit on them is blocked, up to so much.</summary>
public sealed record Shielded(Time At, Who Who, Who By, Amount Block) : Blow(At);

/// <summary>Poison or burning, once a second.</summary>
/// <param name="By">Whose it is that hurt most just now.</param>
public sealed record Ticked(Time At, Who Who, Who By, Amount Damage, Amount HpAfter, bool IsKill) : Blow(At);

/// <summary>Whoever struck was hurt by it.</summary>
/// <param name="By">Who was struck.</param>
public sealed record StruckBack(Time At, Who By, Who Who, Amount Damage, Amount HpAfter, bool IsKill) : Blow(At);

/// <param name="By">Whose blow or poison it was.</param>
public sealed record Fell(Time At, Who Who, Who By) : Blow(At);

/// <summary>A foe comes back to life.</summary>
public sealed record Rose(Time At, Who Who, Amount Hp) : Blow(At);

/// <summary>One of ours gets up again, by an item.</summary>
public sealed record StoodUp(Time At, Who Who, Key<BattleItem> With, Amount Hp) : Blow(At);

/// <param name="By">Whose bomb it is. It is thrown even when they have fallen.</param>
public sealed record BombThrown(Time At, Who By, Key<BattleItem> Item, Key<DamageKind> Element, Seq<Struck> Struck) : Blow(At);

/// <summary>From now on foes hit harder every second.</summary>
public sealed record ClockStarted(Time At) : Blow(At);

public enum Outcome { Won, WipedOut, Stalled }

/// <summary>How a fight went.</summary>
/// <param name="Blows">None in a fight that is only tried.</param>
/// <param name="Squad">How each of ours came out, in their order.</param>
public sealed record BattleRecord(Outcome Outcome, Time Length, Seq<Blow> Blows, Seq<CameOut> Squad)
{
    public bool IsWon => Outcome == Outcome.Won;
}

/// <param name="Healed">With what they blocked for others.</param>
public sealed record CameOut(Amount Hp, bool IsDown, bool IsItemSpent, Amount Dealt, Amount Taken, Amount Healed);
