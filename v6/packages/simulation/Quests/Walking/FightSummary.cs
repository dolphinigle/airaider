using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

public enum KilledBy { Blow, Poison, StrikingBack, Bomb }

/// <param name="Unit">Who struck it.</param>
/// <param name="Hp">What the foe had before it.</param>
/// <param name="MaxHp">What the foe had at first.</param>
/// <param name="WasDown">They had fallen before it: their poison or bomb did it.</param>
public sealed record LastBlow(Id<Unit> Unit, KilledBy How, Amount Hp, Amount MaxHp, bool WasDown = false);

/// <summary>What the battle item somebody took along did in a fight.</summary>
public enum ItemWas
{
    Idle,
    Used,
    /// <summary>It works once a quest, and that was now.</summary>
    UsedUp,
}

/// <summary>What one of the squad did in a fight.</summary>
/// <param name="Class">The skill for fighting their attack is of.</param>
/// <param name="Struck">The foes they struck down, and how.</param>
/// <param name="Hp">What they had left, before they rested.</param>
public sealed record InFight(Id<Unit> Unit, Key<Skill> Class, bool IsImprovised, Seq<KilledBy> Struck, Amount Hp, Amount MaxHp)
{
    /// <summary>They were down when it ended; the first who fell has 1.</summary>
    public int? Fell { get; init; }
    public KilledBy? FellBy { get; init; }
    /// <summary>So many foes had been struck down when they fell.</summary>
    public int? FoesDownThen { get; init; }
    public Amount Dealt { get; init; }
    public Amount Taken { get; init; }
    /// <summary>HP given to others, and what they blocked for them.</summary>
    public Amount Healed { get; init; }
    public ItemWas Item { get; init; }

    /// <summary>Of all their HP.</summary>
    internal Share Left => (Unrounded.Of(Hp) / Unrounded.Of(MaxHp)).ToShare();
}

/// <summary>What is remembered of a fight when all its blows are forgotten.</summary>
/// <param name="Room">Its number, from 0.</param>
public sealed record FightSummary(int Room, Outcome Outcome, Time Length, Seq<InFight> Squad)
{
    public LastBlow? OnBoss { get; init; }
    /// <summary>The quest's last one.</summary>
    public bool IsLast { get; init; }
    /// <summary>It took so long that the foes hit harder and harder.</summary>
    public bool WasLong { get; init; }
    /// <summary>What somebody did or suffered that is worth a word. None: it was a fight like any other.</summary>
    public GreatMoment? Great { get; init; }

    internal Amount Dealt => Squad.Aggregate(Amount.Zero, (sum, one) => sum + one.Dealt);
    /// <summary>None: one alone, or nobody did anything.</summary>
    internal InFight? DidMost => Squad.Count > 1 && Dealt > Amount.Zero ? Squad.MaxBy(one => one.Dealt) : null;
    /// <summary>Of those who stood at the end, who had the least left.</summary>
    internal InFight? Closest => Squad.Where(one => one.Fell is null).MinBy(one => one.Left);
    internal Seq<Id<Unit>> WithItem(ItemWas was) => Squad.Where(one => one.Item == was).Select(one => one.Unit).ToSeq();

    internal static FightSummary Of(int room, Bout bout, BattleRecord record)
    {
        HashSet<int> users = [];
        List<(Who Who, Who By, KilledBy How, Amount Hp)> falls = [];
        Dictionary<Who, (KilledBy How, Amount Hp)> killed = [];
        foreach (Blow blow in record.Blows)
        {
            foreach ((Who who, KilledBy how, Amount hp) in KilledIn(blow)) killed[who] = (how, hp);
            if (UsedBy(blow) is { Side: Side.Squad } user) users.Add(user.Number);
            if (blow is Fell fell && killed.GetValueOrDefault(fell.Who) is var last) falls.Add((fell.Who, fell.By, last.How, last.Hp));
        }
        Who[] down = [.. falls.Where(fall => fall.Who.Side == Side.Squad && record.Squad[fall.Who.Number].IsDown).Select(fall => fall.Who).Reverse().Distinct().Reverse()];
        return new(room, record.Outcome, record.Length, bout.Squad.Index().Select(one =>
        {
            Who who = new(Side.Squad, one.Index);
            CameOut came = record.Squad[one.Index];
            int fell = Array.IndexOf(down, who);
            return new InFight(one.Item.Unit, one.Item.Class, one.Item.IsImprovised, falls.Where(fall => fall.By == who && fall.Who.Side == Side.Foes).Select(fall => fall.How).ToSeq(), came.Hp, one.Item.MaxHp)
            {
                Fell = fell < 0 ? null : fell + 1,
                FellBy = fell < 0 ? null : falls.Last(fall => fall.Who == who).How,
                FoesDownThen = fell < 0 ? null : falls.Take(falls.FindLastIndex(fall => fall.Who == who)).Count(fall => fall.Who.Side == Side.Foes),
                Dealt = came.Dealt,
                Taken = came.Taken,
                Healed = came.Healed,
                Item = came.IsItemSpent && !one.Item.IsItemSpent ? ItemWas.UsedUp : users.Contains(one.Index) ? ItemWas.Used : ItemWas.Idle,
            };
        }).ToSeq())
        { OnBoss = record.IsWon ? OnBossOf() : null, WasLong = record.Blows.Any(blow => blow is ClockStarted) };

        // With what a mod or the quest adds.
        Amount MaxHpOf(Who who) => record.Blows.OfType<Began>().Single().All.Single(one => one.Who == who).MaxHp;

        LastBlow? OnBossOf()
        {
            int boss = bout.Foes.Index().Where(foe => foe.Item.Rank == Rank.Boss).Select(foe => foe.Index).DefaultIfEmpty(-1).First();
            return falls.FindLastIndex(fall => fall.Who == new Who(Side.Foes, boss)) is >= 0 and var last && falls[last] is { By.Side: Side.Squad } fall
                ? new(bout.Squad[fall.By.Number].Unit, fall.How, fall.Hp, MaxHpOf(fall.Who), WasDown: falls.Take(last).Any(before => before.Who == fall.By)) : null;
        }
    }

    private static Who? UsedBy(Blow blow) => blow switch
    {
        ModBroken broken => broken.By,
        BombThrown bomb => bomb.By,
        Fight.Healed { With: not null } healed => healed.By,
        _ => null,
    };

    private static IEnumerable<(Who Who, KilledBy How, Amount HpBefore)> KilledIn(Blow blow) => blow switch
    {
        Acted act => act.Struck.Where(struck => struck.IsKill).Select(struck => (struck.Who, KilledBy.Blow, struck.HpBefore)),
        BombThrown bomb => bomb.Struck.Where(struck => struck.IsKill).Select(struck => (struck.Who, KilledBy.Bomb, struck.HpBefore)),
        Ticked { IsKill: true } tick => [(tick.Who, KilledBy.Poison, tick.HpAfter + tick.Damage)],
        StruckBack { IsKill: true } back => [(back.Who, KilledBy.StrikingBack, back.HpAfter + back.Damage)],
        _ => [],
    };
}
