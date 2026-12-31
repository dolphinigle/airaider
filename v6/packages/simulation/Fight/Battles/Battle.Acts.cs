using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

// What somebody does when it is their turn: they strike from the front, then what their move and its mods do to the struck and for their own side.
internal sealed partial class Battle
{
    private void Act(Combatant one)
    {
        // What the act leads to happens within it, and is told after it.
        int told = _blows?.Count ?? 0;
        List<Struck>? struck = _blows is null ? null : [];
        List<Done>? done = _blows is null ? null : [];

        one.Uses++;
        Share critical = _luck.Critical(one.Who, one.Critical);
        Combatant[] others = [.. Standing(Against(one))];
        List<Combatant> hit = Strike(one, others, HitNow(one) * (Share.All + (_numbers.Critical - Share.All) * critical), critical == Share.All, struck, done);
        foreach (MovePart part in one.Move.Does)
            foreach (Combatant other in hit) Hinder(one, other, part, done);
        if (hit.Contains(others[0]))
            foreach (MovePart part in one.OfMods) Hinder(one, others[0], part, done);
        if (!one.IsDown)
        {
            foreach (MovePart part in one.Move.Does) Help(one, part, isMod: false, done);
            foreach (MovePart part in one.OfMods) Help(one, part, isMod: true, done);
        }
        _blows?.Insert(told, new Acted(_now, one.Who, one.Move.Key, one.Fighter?.Element ?? _mods.FoesHitWith, critical == Share.All, struck!.ToSeq(), done!.ToSeq()));
    }

    /// <summary>What a plain hit of theirs does just now.</summary>
    private Unrounded HitNow(Combatant one)
    {
        Unrounded hit = Unrounded.Of(one.Hit) * (Share.All + one.Strength.At(_now)) * (Share.All - one.Weakness.At(_now));
        hit = one.IsOurs ? hit * (Share.All + PlaceOf(one)) : hit * FoesByNow;
        foreach (MovePart part in one.OfAll)
            hit = part switch
            {
                HarderWhenHurt harder => one.ByLostHp(hit, harder.Size),
                HarderEachUse harder => hit * (Share.All + At(harder, one.Uses)),
                _ => hit,
            };
        return hit;

        static Share At(HarderEachUse harder, int use)
        {
            Share now = harder.From + harder.Step * (use - 1);
            return harder.Step > Share.None == now > harder.Until ? harder.Until : now;
        }
    }

    /// <summary>What it is worth to stand here, among those of the squad who still stand.</summary>
    private Share PlaceOf(Combatant one)
    {
        if (!_numbers.Places.TryGetValue(one.Fighter!.Class, out Seq<Share>? places)) return Share.None;
        int inFront = 0;
        for (int number = 0; number < one.Who.Number; number++)
            if (!_squad[number].IsDown) inFront++;
        return places[Math.Min(inFront, places.Count - 1)];
    }

    /// <returns>Whom it struck who still stands.</returns>
    private List<Combatant> Strike(Combatant one, Combatant[] others, Unrounded hit, bool isCritical, List<Struck>? struck, List<Done>? done)
    {
        List<Combatant> stand = [];
        int reach = one.Move.Reach switch { Reach.Front => 1, Reach.All => others.Length, _ => Math.Min(2, others.Length) };
        for (int at = 0; at < reach && !one.IsDown; at++)
        {
            Combatant other = others[at];
            if (other.IsDown) continue;
            Unrounded onThis = hit;
            foreach (MovePart part in one.OfAll)
                if (part is HarderOnHurt harder) onThis = other.ByLostHp(onThis, harder.Size);
            Unrounded blow = onThis * (at == 1 && one.Move.Reach == Reach.FrontAndNext ? one.Move.HitOnNext : one.OfHit);
            bool hasMore = AModWorks(one, other, isFirst: at == 0);
            Landed landed = Hurt(other, one, blow, one.Fighter?.Element, How.Hit);
            struck?.Add(Tell(one, other, landed, isCritical, hasMore));
            if (!landed.IsKill) Poison(one, other, onThis, blow, done);
            After(other, one);
            if (!other.IsDown) stand.Add(other);
            StrikeBack(one, other);
        }
        return stand;
    }

    /// <summary>Whether a mod of the attack does something of its own on this one, and doesn't only make every hit larger.</summary>
    private static bool AModWorks(Combatant one, Combatant other, bool isFirst)
    {
        foreach (MovePart part in one.OfMods)
            if (part switch
            {
                HurtsOn => true,
                HarderOnHurt => other.IsHurt,
                HarderWhenHurt => one.IsHurt,
                KnocksBack or Weakens => isFirst,
                _ => false,
            }) return true;
        return false;
    }

    /// <summary>What goes on hurting: of a move so much of a plain hit, of a mod so much of what this blow did.</summary>
    private void Poison(Combatant one, Combatant other, Unrounded plain, Unrounded blow, List<Done>? done)
    {
        Unrounded all = blow * one.Poison;
        foreach (MovePart part in one.Move.Does)
            if (part is HurtsOn hurts) all += plain * hurts.Size;
        foreach (MovePart part in one.OfMods)
            if (part is HurtsOn hurts) all += blow * hurts.Size;
        if (all.ToAmount() is var amount && amount == Amount.Zero) return;
        other.Venoms.Add(new(one, amount, _numbers.HurtsFor));
        done?.Add(new Poisoned(other.Who, amount, _numbers.HurtsFor));
    }

    /// <summary>Whoever was struck may have spikes out, and foes may have a mod that hurts who strikes them so.</summary>
    private void StrikeBack(Combatant one, Combatant other)
    {
        if (!one.IsDown && !other.IsDown && other.Spikes > Share.None)
        {
            Share spikes = other.Spikes;
            other.Spikes = Share.None;
            Back(spikes);
        }
        if (!one.IsOurs) return;
        foreach (HurtsBack part in _mods.HurtBack)
            if (!one.IsDown && part.From.Contains(one.Fighter!.Class)) Back(part.Size);

        void Back(Share size)
        {
            Landed landed = Hurt(one, other, Unrounded.Of(other.Hit) * size * (other.IsOurs ? Share.All : FoesByNow), other.Fighter?.Element, How.Back);
            _blows?.Add(new StruckBack(_now, other.Who, one.Who, landed.Damage, one.Hp, landed.IsKill));
            After(one, other);
        }
    }

    private void Hinder(Combatant one, Combatant other, MovePart part, List<Done>? done)
    {
        if (other.IsDown) return;
        switch (part)
        {
            case KnocksBack knock:
                Time before = other.Ready;
                other.Ready = Time.Earlier(other.Ready + one.Cooldown * (knock.Size * one.Effect), ClockOf(other) + other.Cooldown);
                done?.Add(new Pushed(other.Who, other.Ready - before));
                break;
            case Weakens weaken:
                other.Weakness = For(one, weaken.Size, weaken.For);
                done?.Add(new Weakened(other.Who, other.Weakness.Size, one.Cooldown * weaken.For));
                break;
            case Marks mark:
                other.Mark = For(one, mark.Size, Share.All);
                done?.Add(new Marked(other.Who, other.Mark.Size, one.Cooldown));
                break;
        }
    }

    /// <summary>Somebody who can only help themselves gets nothing from another.</summary>
    private void Help(Combatant one, MovePart part, bool isMod, List<Done>? done)
    {
        // Heals and blocks go by what they do in the time until they act again.
        Amount Give(Share size) => (one.Cooldown.Of(one.Damage) * size).ToAmount();
        switch (part)
        {
            case Blocks block: Shield(one, one, Give(block.Size), isMore: isMod); break;
            case ShieldsFront shield: if (Helped(one).FirstOrDefault() is { } front) Shield(front, one, Give(shield.Size)); break;
            case Braces brace:
                one.Brace = brace.Size * one.Effect;
                done?.Add(new Braced(one.Who, one.Brace));
                break;
            case StrikesBack spikes:
                one.Spikes = spikes.Size;
                done?.Add(new Bristled(one.Who));
                break;
            case HealsSelf heal: Heal(one, one, Give(heal.Size)); break;
            case HealsMostHurt heal: if (MostHurt(Helped(one)) is { } worst) Heal(worst, one, Give(heal.Size)); break;
            case HurriesOthers hurry:
                foreach (Combatant mate in Mates(one))
                {
                    Time before = mate.Ready;
                    mate.Ready = Time.Later(ClockOf(mate), mate.Ready - one.Cooldown * (hurry.Size * one.Effect));
                    if (mate.Ready < before) done?.Add(new Hurried(mate.Who, before - mate.Ready));
                }
                break;
            case StrengthensOthers strengthen: foreach (Combatant mate in Mates(one)) Strengthen(mate, strengthen.Size, Share.All); break;
            case StrengthensFront strengthen: if (Mates(one).FirstOrDefault() is { } first) Strengthen(first, strengthen.Size, strengthen.For); break;
        }

        void Strengthen(Combatant mate, Share size, Share time)
        {
            mate.Strength = For(one, size, time);
            done?.Add(new Strengthened(mate.Who, mate.Strength.Size, one.Cooldown * time));
        }
    }

    private IEnumerable<Combatant> Helped(Combatant by) => Standing(SideOf(by)).Where(CanBeHelped);
    private IEnumerable<Combatant> Mates(Combatant by) => Helped(by).Where(other => other != by);
    private bool CanBeHelped(Combatant one) => !one.IsOurs || one.Fighter!.Class != _numbers.HelpsItselfOnly;
    private Lasting For(Combatant by, Share size, Share time) => new(size * by.Effect, _now + by.Cooldown * time);
    private Time ClockOf(Combatant one) => one.IsOurs ? _mods.OnSquadClock(_now) : _now;
}
