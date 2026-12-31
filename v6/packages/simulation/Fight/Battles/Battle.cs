using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>
/// One fight being fought. It goes from moment to moment: to the next in which somebody can act, a bomb flies or poison is paid. In each, foes
/// regenerate, poison works, then the squad acts front to back, then its bomb, then the foes. A chance is found by fighting it a hundred times, so
/// what is done in every moment takes no memory: plain loops, no queries.
/// </summary>
internal sealed partial class Battle
{
    private readonly Bout _bout;
    private readonly FightNumbers _numbers;
    private readonly EnemyKind _kind;
    private readonly ModsInPlay _mods;
    private readonly Luck _luck;
    private readonly Combatant[] _squad, _foes, _all;
    private readonly bool _hasBoss, _isEveryBeat;
    /// <summary>Of one of the squad on average, in a second. Foes heal and block by it.</summary>
    private readonly Amount _damageOfOne;
    private readonly Amount _regenerates, _bomb;
    private readonly Share _drinks;
    private readonly List<Blow>? _blows;
    private Time _now, _nextBomb;
    private Outcome? _outcome;

    /// <param name="isTold">With every blow. Without: only how it ends.</param>
    /// <param name="isEveryBeat">For the test that nothing is ever jumped over.</param>
    public Battle(Reading reading, Bout bout, Luck luck, bool isTold, bool isEveryBeat = false)
    {
        _bout = bout;
        _numbers = reading.The<FightNumbers>();
        _kind = reading.Def(bout.Kind);
        _mods = new(reading, bout);
        _luck = luck;
        _isEveryBeat = isEveryBeat;
        _blows = isTold ? [] : null;
        _hasBoss = bout.Foes.Any(foe => foe.Rank == Rank.Boss);
        _squad = [.. bout.Squad.Select((fighter, number) => Ours(reading, fighter, new(Side.Squad, number)))];
        Combatant[] first = [.. Standing(_squad)];
        Amount together = first.Aggregate(Amount.Zero, (all, one) => all + one.Damage);
        _damageOfOne = first.Length == 0 ? Amount.Zero : Unrounded.Of(together).Times(1, first.Length).ToAmount();
        _foes = [.. bout.Foes.Select((foe, number) => OfFoes(reading, bout, foe, new(Side.Foes, number)))];
        _all = [.. _squad, .. _foes];
        _regenerates = _damageOfOne * _mods.Regenerate;
        _drinks = _mods.DrinkLife == Share.None ? Share.None : _mods.DrinkLife * (Share.All + reading.ExpectedBonus(bout.Difficulty, bout.Level));
        if (_mods.Bomb is not var (_, bomb)) return;
        _nextBomb = Time.OfSeconds(bomb.EverySeconds);
        _bomb = (_nextBomb.Of(together) * bomb.Size * bomb.WhereAnswered).ToAmount();
    }

    public BattleRecord Fight()
    {
        Begin();
        while (_outcome is null)
        {
            Time last = _now;
            _now = NextMoment();
            if (_now > _numbers.End) (_now, _outcome) = (_numbers.End, Outcome.Stalled);
            else Pass(last);
        }
        return new(_outcome.Value, _now, _blows?.ToSeq() ?? [], _squad.Select(one => new CameOut(one.Hp, one.IsDown, one.IsItemSpent, one.Dealt, one.Taken, one.Healed)).ToSeq());
    }

    private void Begin()
    {
        _blows?.Add(new Began(_now, _bout, _all.Select(one => new Stood(one.Who, one.Hp, one.MaxHp)).ToSeq()));
        foreach (Answered one in _mods.Answered) _blows?.Add(new ModBroken(_now, one.By, one.With, one.Mod, IsGone: one.How.Leaves.Count == 0));
        LookWhetherItEnded();
    }

    /// <summary>All that happens in this one moment.</summary>
    private void Pass(Time last)
    {
        Time harder = HarderFrom;
        if (last < harder && _now >= harder) _blows?.Add(new ClockStarted(harder));
        if (_regenerates > Amount.Zero) Regenerate(last);
        if (_now.IsWholeSecond)
        {
            foreach (Combatant one in _all) SufferVenoms(one);
            if (LookWhetherItEnded()) return;
        }
        Time squadClock = _mods.OnSquadClock(_now);
        foreach (Combatant one in _squad)
        {
            if (one.IsDown || one.Ready > squadClock) continue;
            one.Ready = squadClock + one.Cooldown;
            Act(one);
            if (LookWhetherItEnded()) return;
        }
        if (_mods.Bomb is not null && _now >= _nextBomb)
        {
            ThrowBomb();
            if (LookWhetherItEnded()) return;
        }
        foreach (Combatant one in _foes)
        {
            if (one.IsDown || one.Ready > _now) continue;
            one.Ready += one.Cooldown;
            Act(one);
            if (LookWhetherItEnded()) return;
        }
    }

    private Time NextMoment()
    {
        Time next = _numbers.End + _numbers.Beat;
        if (_isEveryBeat) return _now + _numbers.Beat;
        foreach (Combatant one in _squad)
            if (!one.IsDown) next = Time.Earlier(next, _mods.WhenOnSquadClock(one.Ready));
        foreach (Combatant one in _foes)
            if (!one.IsDown) next = Time.Earlier(next, one.Ready);
        if (_mods.Bomb is not null) next = Time.Earlier(next, _nextBomb);
        foreach (Combatant one in _all)
            if (!one.IsDown && one.Venoms.Count > 0) next = Time.Earlier(next, (_now + _numbers.Beat).UpTo(Time.OfSeconds(1)));
        return Time.Later(next.UpTo(_numbers.Beat), _now + _numbers.Beat);
    }

    private bool LookWhetherItEnded()
    {
        _outcome = AreDown(_foes) ? Outcome.Won : AreDown(_squad) ? Outcome.WipedOut : null;
        return _outcome is not null;

        static bool AreDown(Combatant[] side)
        {
            foreach (Combatant one in side)
                if (!one.IsDown) return false;
            return true;
        }
    }

    private Time HarderFrom => _hasBoss ? _numbers.HarderFromWithBoss : _numbers.HarderFrom;

    /// <summary>How hard foes hit by now.</summary>
    private Share FoesByNow => _now <= HarderFrom ? Share.All : Share.All + (_now - HarderFrom).Of(_numbers.HarderEachSecond);

    private static IEnumerable<Combatant> Standing(Combatant[] side) => side.Where(one => !one.IsDown);

    private Combatant[] SideOf(Combatant one) => one.IsOurs ? _squad : _foes;
    private Combatant[] Against(Combatant one) => one.IsOurs ? _foes : _squad;

    private Combatant Ours(Reading reading, Fighter fighter, Who who)
    {
        Unrounded Times(Amount number) => fighter.Factors.Aggregate(Unrounded.Of(number), (all, factor) => all * factor.Times);
        return new()
        {
            Who = who,
            Fighter = fighter,
            Move = reading.Def(fighter.Move),
            OfHit = reading.Def(fighter.Move).Hit,
            OfMods = PartsOf(reading, fighter.Mods),
            MaxHp = fighter.MaxHp,
            Hp = fighter.Hp < fighter.MaxHp ? fighter.Hp : fighter.MaxHp,
            IsDown = fighter.Hp <= Amount.Zero,
            Hit = Times(fighter.Hit).ToAmount(),
            Damage = Times(fighter.Damage).ToAmount(),
            Cooldown = fighter.Cooldown,
            Critical = fighter.Critical,
            Effect = fighter.Effect,
            Ready = fighter.Cooldown * _numbers.Opening,
            OfItem = fighter.Item is { } item ? reading.Def(item).Does : [],
            IsItemSpent = fighter.IsItemSpent,
        };
    }

    private Combatant OfFoes(Reading reading, Bout bout, Foe foe, Who who)
    {
        Seq<MovePart> parts = PartsOf(reading, foe.Mods);
        Time cooldown = foe.Cooldown / _mods.FoesActFaster;
        Amount hp = foe.Hp * bout.FoeHp;
        return new()
        {
            Who = who,
            Foe = foe,
            Move = reading.Def(foe.Move),
            OfHit = reading.Def(foe.Class).HitOf(reading.Def(foe.Move)),
            OfMods = parts,
            MaxHp = hp,
            Hp = hp,
            Hit = foe.Hit * _mods.FoesHit,
            Damage = _damageOfOne,
            Cooldown = cooldown,
            Takes = foe.Takes,
            Poison = foe.Poison,
            Critical = new(parts.OfType<MoreCriticals>().Sum(part => part.Size.Parts)),
            Ready = _luck.FirstAct(who, cooldown * _numbers.Opening),
        };
    }

    private static Seq<MovePart> PartsOf(Reading reading, Seq<Key<Mod>> mods) => mods.SelectMany(mod => reading.Def(mod).Does).ToSeq();
}
