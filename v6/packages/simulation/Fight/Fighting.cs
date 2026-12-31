using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Fight;

public static class Fighting
{
    private static readonly Derived<(Id<Unit> Unit, Key<BattleItem>? Item), Fighter> Fighters = new("fighters", Make);

    /// <summary>Somebody as they would go into a fight, with this item or none and all their HP. It doesn't ask whether they may go: a squad can be tried before it is picked.</summary>
    public static Fighter FighterOf(this Reading reading, Id<Unit> unit, Key<BattleItem>? item = null) => reading.Get(Fighters, (unit, item));

    /// <summary>The whole fight, every blow of it.</summary>
    public static BattleRecord Fight(this Reading reading, Bout bout, Luck luck) => new Battle(reading, bout, luck, isTold: true).Fight();

    /// <summary>The same fight, only to know how it ends.</summary>
    public static BattleRecord TryFight(this Reading reading, Bout bout, Luck luck) => new Battle(reading, bout, luck, isTold: false).Fight();

    private static Fighter Make(Reading reading, (Id<Unit> Unit, Key<BattleItem>? Item) who)
    {
        (Id<Unit> unit, Key<BattleItem>? item) = who;
        FightNumbers numbers = reading.The<FightNumbers>();
        Attack attack = reading.AttackOf(unit);
        Move move = reading.Def(attack.Move);
        Seq<Mod> mods = attack.Mods.Select(reading.Def).ToSeq();
        Share effect = attack.IsImprovised ? reading.Raise(FightModule.ImprovisedDamage, unit, numbers.Improvised).Total : Share.All;

        // Whoever has no skill for fighting makes do with what they do best.
        Share level = reading.WorkingLevel(unit, attack.IsImprovised ? reading.Unit(unit).MainSkill : attack.Class).Total.AsShare();
        Amount damage = reading.Raise(FightModule.Damage, unit, numbers.DamageAt(level), OfItem(FightModule.Damage)).Total;
        Time plain = numbers.CooldownOf(move);
        Amount hit = (plain.Of(damage) * effect).HardenedBy(mods).ToAmount();
        Amount hp = reading.HpOf(unit, OfItem(UnitsModule.Hp)).Total;
        return new(unit, attack.Class, hp, hp, hit < numbers.LeastHit ? numbers.LeastHit : hit, damage * effect, reading.Raise(FightModule.Cooldown, unit, plain.SlowedBy(mods)).Total,
            reading.Raise(FightModule.Crit, unit, numbers.CriticalChance + mods.MoreCriticals()).Total, move.Key, attack.Mods, attack.Element ?? numbers.DamageOf[attack.Class])
        { Effect = effect, Item = item };

        Seq<Bonus> OfItem(Stat stat) => item is not { } with ? []
            : reading.Def(with).Does.OfType<Raises>().SelectMany(raises => reading.Give(stat, raises.Bonuses, reading.NameOf(with), new OneUnit(unit), Cast.Nobody, Share.All)).ToSeq();
    }
}
