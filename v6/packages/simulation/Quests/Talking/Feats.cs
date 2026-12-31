using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>What somebody did or suffered in a fight that is worth a word.</summary>
public enum Feat
{
    /// <summary>Several foes, with one blow.</summary>
    FelledSeveral,
    /// <summary>Every foe that stood, two at least.</summary>
    StruckAll,
    /// <summary>They blocked for another.</summary>
    Shielded,
    /// <summary>They healed another who was about to fall.</summary>
    Healed,
    /// <summary>The last one, with hardly any strength left.</summary>
    FelledLast,
    CriticalKill,
    Critical,
    /// <summary>One after another.</summary>
    FelledMany,
    /// <summary>Their poison or burning did it.</summary>
    WoreDown,
    TookHugeBlow,
    TookCritical,
    BarelyStands,
}

/// <param name="By">Whose it is.</param>
/// <param name="For">Whom they did it for.</param>
public sealed record GreatMoment(Feat Feat, Id<Unit> By, Id<Unit>? For = null)
{
    /// <summary>It happened to them: nobody else would call it great.</summary>
    public bool IsSuffered => Feat is Feat.TookHugeBlow or Feat.TookCritical or Feat.BarelyStands;
}

/// <summary>Finds what was great about a fight that was won.</summary>
internal sealed class Feats
{
    private readonly Bout _bout;
    private readonly BattleRecord _record;
    private readonly QuestTalk _talk;
    private readonly Dictionary<Who, (Amount Hp, Amount MaxHp)> _now = [];
    private readonly Dictionary<Who, Who> _shieldBy = [];
    private readonly SortedDictionary<(int By, int For), Amount> _blocked = [];
    private readonly SortedDictionary<int, int> _kills = [];
    private readonly SortedDictionary<Feat, (GreatMoment Moment, Share Size)> _found = [];

    private Feats(Bout bout, BattleRecord record, QuestTalk talk) => (_bout, _record, _talk) = (bout, record, talk);

    /// <summary>One of all there were, the rarer the more likely. None: nothing was, or it was lost.</summary>
    public static GreatMoment? Of(Bout bout, BattleRecord record, QuestTalk talk, Func<Dice> dice)
    {
        if (!record.IsWon) return null;
        GreatMoment[] found = [.. AllOf(bout, record, talk)];
        return found.Length == 0 ? null : dice().Pick(found, one => talk.Of(one.Feat).Weight);
    }

    internal static IEnumerable<GreatMoment> AllOf(Bout bout, BattleRecord record, QuestTalk talk) => new Feats(bout, record, talk).Find();

    private IEnumerable<GreatMoment> Find()
    {
        FeatNumbers from = _talk.FeatsFrom;
        foreach (Blow blow in _record.Blows) Look(blow);
        foreach (((int by, int @for), Amount all) in _blocked)
            if (OfAll(Ours(@for), all) >= from.Blocked) Note(Feat.Shielded, Ours(by), OfAll(Ours(@for), all), Ours(@for));
        foreach ((int by, int kills) in _kills)
            if (kills >= from.Many) Note(Feat.FelledMany, Ours(by), Share.All * kills);
        foreach (Who who in Enumerable.Range(0, _bout.Squad.Count).Select(Ours))
            if (!_record.Squad[who.Number].IsDown && Left(who) < from.Barely) Note(Feat.BarelyStands, who, Share.All - Left(who));
        return _found.Values.Select(one => one.Moment);
    }

    private void Look(Blow blow)
    {
        switch (blow)
        {
            case Began began:
                foreach (Stood stood in began.All) _now[stood.Who] = (stood.Hp, stood.MaxHp);
                break;
            case Acted { By.Side: Side.Squad } act: OurBlow(act.By, act.Struck, act.IsCritical); break;
            case Acted act: TheirBlow(act); break;
            case BombThrown bomb: OurBlow(bomb.By, bomb.Struck, isCritical: false); break;
            case Shielded shielded: _shieldBy[shielded.Who] = shielded.By; break;
            case Fight.Healed healed:
                if (healed.By is { } by && by != healed.Who && healed.Who.Side == Side.Squad && Left(healed.Who) < _talk.FeatsFrom.AlmostDown && OfAll(healed.Who, healed.Hp) >= _talk.FeatsFrom.Healed)
                    Note(Feat.Healed, by, OfAll(healed.Who, healed.Hp), healed.Who);
                Has(healed.Who, healed.HpAfter);
                break;
            case Ticked tick:
                Has(tick.Who, tick.HpAfter);
                if (tick.IsKill && tick.By.Side == Side.Squad) Kill(tick.By, Feat.WoreDown);
                break;
            case StruckBack back:
                Has(back.Who, back.HpAfter);
                if (back.IsKill && back.By.Side == Side.Squad) Kill(back.By, null);
                break;
            case Rose rose: Has(rose.Who, rose.Hp); break;
            case StoodUp up: Has(up.Who, up.Hp); break;
        }
    }

    private void OurBlow(Who by, Seq<Struck> struck, bool isCritical)
    {
        int stood = _bout.Foes.Index().Count(foe => _now[new(Side.Foes, foe.Index)].Hp > Amount.Zero), hit = struck.Select(one => one.Who).Distinct().Count(), felled = 0;
        foreach (Struck one in struck)
        {
            Has(one.Who, one.HpAfter);
            if (one.IsKill) felled++;
        }
        for (int kill = 0; kill < felled; kill++) Kill(by, null);
        if (felled > 1) Note(Feat.FelledSeveral, by, Share.All * felled);
        else if (hit > 1 && hit == stood) Note(Feat.StruckAll, by, Share.All * hit);
        if (isCritical && struck.Count > 0) Note(felled > 0 ? Feat.CriticalKill : Feat.Critical, by, Share.All * (struck.Any(one => IsBoss(one.Who)) ? 2 : 1));
    }

    private void TheirBlow(Acted act)
    {
        foreach (Struck one in act.Struck.Where(one => one.Who.Side == Side.Squad))
        {
            if (one.Blocked > Amount.Zero && _shieldBy.Remove(one.Who, out Who by) && by != one.Who) _blocked[(by.Number, one.Who.Number)] = _blocked.GetValueOrDefault((by.Number, one.Who.Number)) + one.Blocked;
            Has(one.Who, one.HpAfter);
            if (one.IsKill || _record.Squad[one.Who.Number].IsDown) continue;
            if (OfAll(one.Who, one.Damage) >= _talk.FeatsFrom.HugeBlow) Note(Feat.TookHugeBlow, one.Who, OfAll(one.Who, one.Damage));
            if (act.IsCritical) Note(Feat.TookCritical, one.Who, OfAll(one.Who, one.Damage));
        }
    }

    private void Kill(Who by, Feat? how)
    {
        _kills[by.Number] = _kills.GetValueOrDefault(by.Number) + 1;
        if (how is { } feat) Note(feat, by, Share.All);
        // That the boss fell is told anyway.
        bool wasLast = _bout.Foes.Index().All(foe => _now[new(Side.Foes, foe.Index)].Hp <= Amount.Zero);
        if (wasLast && !_bout.Foes.Any(foe => foe.Rank == Rank.Boss) && Left(by) is var left && left > Share.None && left < _talk.FeatsFrom.AlmostDown) Note(Feat.FelledLast, by, Share.All);
    }

    // Of each kind the greatest is kept, and of the same the first.
    private void Note(Feat feat, Who by, Share size, Who? @for = null)
    {
        if (_found.TryGetValue(feat, out (GreatMoment, Share Size) known) && known.Size >= size) return;
        _found[feat] = (new(feat, UnitOf(by), @for is { } other ? UnitOf(other) : null), size);
    }

    private static Who Ours(int number) => new(Side.Squad, number);

    private void Has(Who who, Amount hp) => _now[who] = _now[who] with { Hp = hp };

    private Share Left(Who who) => OfAll(who, _now[who].Hp);

    private Share OfAll(Who who, Amount hp) => (Unrounded.Of(hp) / Unrounded.Of(_now[who].MaxHp)).ToShare();

    private bool IsBoss(Who who) => who.Side == Side.Foes && _bout.Foes[who.Number].Rank == Rank.Boss;

    private Id<Unit> UnitOf(Who who) => _bout.Squad[who.Number].Unit;
}
