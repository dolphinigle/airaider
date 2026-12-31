using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

/// <summary>
/// How strong the foes of one fight are, so that an ordinary squad of that level needs so long for them and loses so much. Together they are worth
/// what such a squad does in that time; each has its share of it, by its rank and mods, and turns that into HP and harm as its class does.
/// </summary>
internal sealed class Strength(Reading reading, FightPlan plan, Seq<DealtFoe> foes)
{
    private readonly FightNumbers _numbers = reading.The<FightNumbers>();
    private readonly FoeNumbers _foeNumbers = reading.The<FoeNumbers>();
    private readonly Difficulty _difficulty = reading.Def(plan.Difficulty);
    /// <summary>Of an ordinary one of the squad.</summary>
    private readonly Unrounded _hp = Unrounded.Of(reading.The<GrowthNumbers>().HpAt(plan.Level));
    private readonly Unrounded _damage = Unrounded.Of(reading.The<FightNumbers>().DamageAt(Share.All * plan.Level)) * (Share.All + reading.ExpectedBonus(plan.Difficulty, plan.Level));
    private readonly Unrounded _squad = Unrounded.Of(plan.Squad);
    private readonly Edge? _edge = plan.IsLast ? reading.Get(Edge.All, (plan.Squad, foes.Count, plan.Fights)) : null;

    /// <param name="easier">What an easy fight takes off.</param>
    public Seq<Foe> Of(Share easier)
    {
        Unrounded length = Seconds(plan.IsLast ? _difficulty.LastLength : _foeNumbers.Length), worth = _squad * _damage * length * easier * plan.Worth;
        Unrounded[] hp = HpOf(worth);
        Time[] cooldowns = [.. foes.Select(CooldownOf)];
        Unrounded[] harm = HarmOf(hp, worth, length);
        Unrounded less = TakeOffTheBeats(hp, harm, cooldowns) * (plan.IsLast ? _foeNumbers.LastHits : Share.All);
        return foes.Select((foe, place) => Make(foe, hp[place], harm[place] * less / HarmByMods(foe), cooldowns[place])).ToSeq();
    }

    /// <summary>All the HP there are, by what each is worth and puts into them.</summary>
    private Unrounded[] HpOf(Unrounded worth)
    {
        Unrounded[] own = [.. foes.Select(foe => WorthOf(foe) * foe.Class.Hp * HpByMods(foe))];
        Unrounded together = Unrounded.Sum(own), all = _edge is null ? worth : worth / _edge.Lasts;
        return [.. own.Select(one => all * (one / together))];
    }

    /// <summary>What each does in a second. A foe further back lives longer, so what it does counts for all the HP before it, too.</summary>
    private Unrounded[] HarmOf(Unrounded[] hp, Unrounded worth, Unrounded length)
    {
        Unrounded[] own = [.. foes.Select(foe => WorthOf(foe) * (Share.All - foe.Class.Hp) * HarmByMods(foe))];
        Unrounded before = Unrounded.Zero, counted = Unrounded.Zero;
        for (int place = 0; place < own.Length; place++)
        {
            before += hp[place];
            counted += own[place] * before;
        }
        // As much as equal foes would do who cost the squad what this fight should.
        Unrounded more = Unrounded.Of(foes.Count + 1), each = _edge?.Harm ?? _squad * _foeNumbers.Costs * Share.Percent(200) / more;
        Unrounded wanted = each * _hp / length * worth * more * Share.Percent(50);
        return [.. own.Select(one => wanted / counted * one)];
    }

    /// <summary>Blows come one by one, so some is wasted on both sides. It comes off the HP, and what comes back is how much of the harm stays.</summary>
    private Unrounded TakeOffTheBeats(Unrounded[] hp, Unrounded[] harm, Time[] cooldowns)
    {
        Unrounded ourBlow = _damage * Seconds(_numbers.Cooldown), all = Unrounded.Sum(harm);
        // The blow that fells one has some left over, and nothing of it reaches the next.
        for (int place = 1; place < hp.Length; place++) hp[place] = Unrounded.Most(Unrounded.One, hp[place] - ourBlow * Share.Percent(50));
        TakeOff(hp, _squad * _damage * Seconds(_numbers.LateStart()), fromFront: true);
        Unrounded lead = Unrounded.Sum(harm.Select((one, place) => one * reading.LeadOf(cooldowns[place])));
        if (_edge is null)
        {
            Unrounded costs = _squad * _hp * _foeNumbers.Costs;
            return costs / (costs + lead);
        }
        Unrounded standing = Unrounded.Of(_edge.Squad.Count), others = standing - Unrounded.One;
        TakeOff(hp, others * _damage * Unrounded.Sum(harm.Select((one, place) => one * reading.LossTo(cooldowns[place]))) / all, fromFront: false);
        Unrounded left = Unrounded.Sum(harm.Select((one, place) => one * one * Seconds(cooldowns[place]))) / all * Share.Percent(50);
        return Unrounded.One / (Unrounded.One - standing * (others * left * Share.Percent(50) - lead) / (Edge.Weight(_edge.Squad) * _hp));
    }

    /// <summary>One HP stays to everybody.</summary>
    private static void TakeOff(Unrounded[] hp, Unrounded much, bool fromFront)
    {
        for (int step = 0; step < hp.Length; step++)
        {
            int place = fromFront ? step : hp.Length - 1 - step;
            Unrounded taken = Unrounded.Least(much, Unrounded.Most(Unrounded.Zero, hp[place] - Unrounded.One));
            hp[place] -= taken;
            much -= taken;
        }
    }

    private Foe Make(DealtFoe foe, Unrounded hp, Unrounded harm, Time cooldown)
    {
        Share takes = Starred<TakesLess>(foe, less => less.By), hits = Starred<HitsMore>(foe, more => more.By);
        Amount hit = (harm * Seconds(_numbers.CooldownOf(foe.Move)) * hits).HardenedBy(foe.Mods).ToAmount();
        return new(foe.Class.Key, foe.Rank, foe.Move.Key, foe.Mods.Select(mod => mod.Key).ToSeq(), foe.Starred, (hp / takes).ToAmount(), hit < _numbers.LeastHit ? _numbers.LeastHit : hit, cooldown)
        {
            Takes = (Unrounded.One / takes).ToShare(),
            Poison = Starred<Poisons>(foe, poison => poison.Size) - Share.All,
        };
    }

    private Time CooldownOf(DealtFoe foe) => _numbers.CooldownOf(foe.Move).SlowedBy(foe.Mods) / Starred<ActsFaster>(foe, faster => faster.By);

    private Unrounded WorthOf(DealtFoe foe) => Unrounded.Of(_foeNumbers.Worth[(int)foe.Rank]) * foe.Chance;

    /// <summary>What its starred mods make of its HP, as if they were HP: who takes half has twice as many.</summary>
    private Share HpByMods(DealtFoe foe) => Starred<MoreHp>(foe, more => more.By) * Starred<TakesLess>(foe, less => less.By);

    /// <summary>What all its other mods are worth. A foe pays for them with its plain hit.</summary>
    private Share HarmByMods(DealtFoe foe)
    {
        Share worth = foe.Mods.Aggregate(Share.All, (all, _) => all * (Share.All + reading.The<ExpectedNumbers>().ModWorth));
        return foe.Starred.Where(one => !reading.Def(one.Mod).Does.Any(part => part is MoreHp or TakesLess)).Aggregate(worth, (all, one) => all * _foeNumbers.With(one.Star));
    }

    /// <summary>What parts of this kind come to with the stars they have: 165% for all of it with three.</summary>
    private Share Starred<TPart>(DealtFoe foe, Func<TPart, Share> size) where TPart : FoePart => foe.Starred
        .SelectMany(one => reading.Def(one.Mod).Does.OfType<TPart>().Select(part => size(part) * (_foeNumbers.With(one.Star) - Share.All)))
        .Aggregate(Share.All, (all, more) => all * (Share.All + more));

    private static Unrounded Seconds(Time time) => time.Of(Amount.Of(1));
}
