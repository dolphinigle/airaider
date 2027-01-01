using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

// What a blow does to whoever it lands on, what heals, and what happens when somebody has no HP left.
internal sealed partial class Battle
{
    private enum How { Hit, Bomb, Venom, Back }

    private readonly record struct Landed(Amount Damage, Amount Before, Amount Blocked, Match Match, bool IsKill);

    private Landed Hurt(Combatant one, Combatant by, Unrounded blow, Key<DamageKind>? element, How how)
    {
        Match match = one.IsOurs || element is null ? Match.Usual : element == _kind.WeakTo ? Match.Weak : element == _kind.Resists ? Match.Resisted : Match.Usual;
        blow = one.IsOurs ? blow : OnFoe(one, by, blow, match, how);
        if (how != How.Back) blow *= Share.All + one.Mark.At(_now);
        if (how is How.Hit or How.Bomb) (blow, one.Brace) = (blow * (Share.All - one.Brace), Share.None);

        Amount damage = blow.ToAmount(), blocked = Amount.Zero, before = one.Hp;
        if (how is (How.Hit or How.Bomb) && one.Block > Amount.Zero)
        {
            blocked = Less(damage, one.Block);
            damage -= blocked;
            if (one.BlockedBy is { } friend) friend.Healed += blocked;
            (one.Block, one.BlockedBy) = (Amount.Zero, null);
        }
        damage = Less(damage, one.Hp);
        one.Hp -= damage;
        one.Taken += damage;
        by.Dealt += damage;
        if (one.IsOurs && _drinks > Share.None) DrinkLife(damage * _drinks);
        return new(damage, before, blocked, match, one.Hp == Amount.Zero);
    }

    private Unrounded OnFoe(Combatant foe, Combatant by, Unrounded blow, Match match, How how)
    {
        blow = blow * _mods.SquadHits * foe.Takes * match switch { Match.Weak => _numbers.Weak, Match.Resisted => _numbers.Resisted, _ => Share.All };
        foreach (TakesLess less in _mods.TakeLess)
            // A bomb is nobody's own hit.
            if (less.From.Count == 0 || how != How.Bomb && less.From.Contains(by.Fighter!.Class)) blow /= Share.All + less.By;
        return blow;
    }

    /// <summary>They fall, or something helps them up, or they drink what they have for it.</summary>
    private void After(Combatant one, Combatant by)
    {
        if (one.IsDown) return;
        if (one.Hp > Amount.Zero) DrinkDraught(one);
        else if (!one.IsOurs && _mods.RiseWith is { } hp && !one.HasRisen)
        {
            one.HasRisen = true;
            one.Hp = one.MaxHp * hp;
            _blows?.Add(new Rose(_now, one.Who, one.Hp));
        }
        else if (!one.IsItemSpent && one.OfItem.OfType<StandsUpOnce>().FirstOrDefault() is { } stands)
        {
            one.IsItemSpent = true;
            one.Hp = one.MaxHp * stands.Hp;
            _blows?.Add(new StoodUp(_now, one.Who, one.Fighter!.Item!.Value, one.Hp));
        }
        else
        {
            one.IsDown = true;
            _blows?.Add(new Fell(_now, one.Who, by.Who));
        }
    }

    private void DrinkDraught(Combatant one)
    {
        if (one.IsItemSpent || one.OfItem.OfType<HealsOnce>().FirstOrDefault() is not { } draught || one.Hp >= one.MaxHp * draught.Below) return;
        one.IsItemSpent = true;
        Amount healed = Less(one.MaxHp * draught.Hp, one.MaxHp - one.Hp);
        one.Hp += healed;
        _blows?.Add(new Healed(_now, one.Who, HealedBy.Item, healed, one.Hp) { By = one.Who, With = one.Fighter!.Item });
    }

    private void Heal(Combatant one, Combatant by, Amount hp)
    {
        Amount healed = Less(hp, one.MaxHp - one.Hp);
        if (one.IsDown || healed <= Amount.Zero) return;
        one.Hp += healed;
        by.Healed += healed;
        _blows?.Add(new Healed(_now, one.Who, HealedBy.Move, healed, one.Hp) { By = by.Who });
    }

    /// <param name="isMore">It comes on top of what they have, and stays a friend's if it was one's.</param>
    private void Shield(Combatant one, Combatant by, Amount block, bool isMore = false)
    {
        one.Block = isMore ? one.Block + block : block;
        if (!isMore) one.BlockedBy = one == by ? null : by;
        _blows?.Add(new Shielded(_now, one.Who, by.Who, one.Block));
    }

    /// <summary>What the foes' blows did heals the one of them who needs it most.</summary>
    private void DrinkLife(Amount hp)
    {
        if (MostHurt(Standing(_foes)) is not { } foe || Less(hp, foe.MaxHp - foe.Hp) is var healed && healed <= Amount.Zero) return;
        foe.Hp += healed;
        _blows?.Add(new Healed(_now, foe.Who, HealedBy.DrinkingLife, healed, foe.Hp));
    }

    private void Regenerate(Time last)
    {
        // What came together until now, less what came until then: nothing is lost by rounding.
        Amount since = _now.Of(_regenerates).ToAmount() - last.Of(_regenerates).ToAmount();
        foreach (Combatant foe in _foes)
        {
            if (foe.IsDown || !foe.IsHurt) continue;
            Amount healed = Less(since, foe.MaxHp - foe.Hp);
            foe.Hp += healed;
            _blows?.Add(new Healed(_now, foe.Who, HealedBy.Regenerating, healed, foe.Hp));
        }
    }

    /// <summary>A second's part of all that is in them.</summary>
    private void SufferVenoms(Combatant one)
    {
        if (one.IsDown || one.Venoms.Count == 0) return;
        Amount before = one.Hp, most = new(-1);
        Combatant worst = one.Venoms[0].By;
        foreach ((int number, Venom venom) in one.Venoms.Index())
        {
            Amount damage = Hurt(one, venom.By, Unrounded.Of(venom.Next()), venom.By.Fighter?.Element, How.Venom).Damage;
            if (damage > most) (most, worst) = (damage, venom.By);
            if (one.Hp > Amount.Zero && number < one.Venoms.Count - 1) continue;
            _blows?.Add(new Ticked(_now, one.Who, worst.Who, before - one.Hp, one.Hp, one.Hp == Amount.Zero));
            // Whoever's poison took the last of it has felled them, though another's may have done more. If they rise, the rest is paid by what they have then.
            After(one, venom.By);
            if (one.IsDown) break;
            (before, most) = (one.Hp, new(-1));
        }
        one.Venoms.RemoveAll(venom => venom.IsPaid);
    }

    /// <summary>On every foe, whoever has the bombs still standing or not.</summary>
    private void ThrowBomb()
    {
        (Answered by, ThrowsBombs bomb) = _mods.Bomb!.Value;
        Combatant thrower = _squad[by.By.Number];
        int told = _blows?.Count ?? 0;
        List<Struck>? struck = _blows is null ? null : [];
        foreach (Combatant foe in Standing(_foes).ToArray())
        {
            Landed landed = Hurt(foe, thrower, Unrounded.Of(_bomb), bomb.Damage, How.Bomb);
            struck?.Add(Tell(thrower, foe, landed, isCritical: false, hasMore: false));
            After(foe, thrower);
        }
        _nextBomb += Time.OfSeconds(bomb.EverySeconds);
        _blows?.Insert(told, new BombThrown(_now, by.By, by.With, bomb.Damage, struck!.ToSeq()));
    }

    private Struck Tell(Combatant by, Combatant one, Landed landed, bool isCritical, bool hasMore) =>
        new(one.Who, landed.Damage, landed.Before, one.Hp, landed.Match, landed.Blocked, landed.IsKill, ForceOf(by, one, landed, isCritical, hasMore));

    private Force ForceOf(Combatant by, Combatant one, Landed landed, bool isCritical, bool hasMore)
    {
        bool isWeak = landed.Match == Match.Weak, isLast = !one.IsOurs && Standing(_foes).Count() == 1;
        if (landed.Damage >= one.MaxHp * _numbers.BigBlow || isCritical && isWeak || landed.IsKill && (isLast || one.Foe is { Rank: not Rank.Normal })) return Force.Big;
        return landed.Damage >= one.MaxHp * _numbers.MediumBlow || isCritical || isWeak || landed.IsKill || hasMore || by.Foe is { Rank: Rank.Boss } ? Force.Medium : Force.Small;
    }

    private static Combatant? MostHurt(IEnumerable<Combatant> all)
    {
        Combatant? worst = null;
        foreach (Combatant one in all)
            if (one.IsHurt && (worst is null || one.IsWorseOffThan(worst))) worst = one;
        return worst;
    }

    private static Amount Less(Amount a, Amount b) => a < b ? a : b;
}
