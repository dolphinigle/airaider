using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

public enum KilledBy { Blow, Poison, StrikingBack, Bomb }

/// <param name="Unit">Who struck it.</param>
/// <param name="Hp">What the foe had before it.</param>
public sealed record LastBlow(Id<Unit> Unit, KilledBy How, Amount Hp);

/// <summary>What one of the squad did in a fight.</summary>
/// <param name="Class">The skill for fighting their attack is of.</param>
/// <param name="Struck">The foes they struck down, and how.</param>
/// <param name="Hp">What they had left, before they rested.</param>
public sealed record InFight(Id<Unit> Unit, Key<Skill> Class, bool IsImprovised, Seq<KilledBy> Struck, Amount Hp, Amount MaxHp)
{
    /// <summary>They were down when it ended; the first who fell has 1.</summary>
    public int? Fell { get; init; }
    public KilledBy? FellBy { get; init; }
    public Amount Dealt { get; init; }
    public Amount Taken { get; init; }
}

/// <summary>What is remembered of a fight when all its blows are forgotten.</summary>
/// <param name="Room">Its number, from 0.</param>
public sealed record FightSummary(int Room, Outcome Outcome, Time Length, Seq<InFight> Squad)
{
    public LastBlow? OnBoss { get; init; }

    internal static FightSummary Of(int room, Bout bout, BattleRecord record)
    {
        List<(Who Who, Who By, KilledBy How, Amount Hp)> falls = [];
        Dictionary<Who, (KilledBy How, Amount Hp)> killed = [];
        foreach (Blow blow in record.Blows)
        {
            foreach ((Who who, KilledBy how, Amount hp) in KilledIn(blow)) killed[who] = (how, hp);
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
                Dealt = came.Dealt,
                Taken = came.Taken,
            };
        }).ToSeq())
        { OnBoss = record.IsWon ? OnBossOf() : null };

        LastBlow? OnBossOf()
        {
            int boss = bout.Foes.Index().Where(foe => foe.Item.Rank == Rank.Boss).Select(foe => foe.Index).DefaultIfEmpty(-1).First();
            return falls.FindLastIndex(fall => fall.Who == new Who(Side.Foes, boss)) is >= 0 and var last && falls[last] is { By.Side: Side.Squad } fall ? new(bout.Squad[fall.By.Number].Unit, fall.How, fall.Hp) : null;
        }
    }

    private static IEnumerable<(Who Who, KilledBy How, Amount HpBefore)> KilledIn(Blow blow) => blow switch
    {
        Acted act => act.Struck.Where(struck => struck.IsKill).Select(struck => (struck.Who, KilledBy.Blow, struck.HpBefore)),
        BombThrown bomb => bomb.Struck.Where(struck => struck.IsKill).Select(struck => (struck.Who, KilledBy.Bomb, struck.HpBefore)),
        Ticked { IsKill: true } tick => [(tick.Who, KilledBy.Poison, tick.HpAfter + tick.Damage)],
        StruckBack { IsKill: true } back => [(back.Who, KilledBy.StrikingBack, back.HpAfter + back.Damage)],
        _ => [],
    };
}
