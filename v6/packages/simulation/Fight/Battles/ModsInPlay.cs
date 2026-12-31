using Misfits.Core;
using Misfits.Items;

namespace Misfits.Fight;

/// <summary>An item that answers a mod of the foes, and who has it with them.</summary>
internal sealed record Answered(Key<FoeMod> Mod, Who By, Key<BattleItem> With, Answers How);

/// <summary>What lies on every foe of this fight, after the squad's items have taken away what they can. Items count for the whole squad, even when who has them is down.</summary>
internal sealed class ModsInPlay
{
    private readonly Seq<FoePart> _parts;

    public ModsInPlay(Reading reading, Bout bout)
    {
        Answered = Answers(reading, bout).ToSeq();
        _parts = bout.Mods.SelectMany(mod => Answered.FirstOrDefault(one => one.Mod == mod)?.How.Leaves ?? reading.Def(mod).Does).ToSeq();
        Bomb = Answered.SelectMany(one => reading.Def(one.With).Does.OfType<ThrowsBombs>().Select(bomb => (one, bomb))).Select(found => ((Answered, ThrowsBombs)?)found).FirstOrDefault();
        SquadHits = Answered.Aggregate(Share.All, (all, one) => all * one.How.SquadHits);
        FoesHit = Of<HitsMore>().Aggregate(Share.All, (all, part) => all * (Share.All + part.By));
        FoesActFaster = Of<ActsFaster>().Aggregate(Share.All, (all, part) => all * (Share.All + part.By));
        TakeLess = Of<TakesLess>().ToSeq();
        HurtBack = Of<HurtsBack>().ToSeq();
        Regenerate = Of<Regenerates>().Aggregate(Share.None, (all, part) => all + part.Size);
        DrinkLife = Of<DrinksLife>().Aggregate(Share.None, (all, part) => all + part.Size);
        RiseWith = Of<RisesOnce>().FirstOrDefault()?.Hp;
        FoesHitWith = Of<HitsMore>().Select(part => part.With).FirstOrDefault(kind => kind is not null);
        if (Of<Ambushes>().FirstOrDefault() is not { } ambush) return;
        SquadSpeed = ambush.Speed;
        SlowUntil = Time.OfSeconds(bout.Foes.Any(foe => foe.Rank == Rank.Boss) ? ambush.SecondsWithBoss : ambush.Seconds);
    }

    public Seq<Answered> Answered { get; }
    public (Answered By, ThrowsBombs What)? Bomb { get; }
    public Share SquadHits { get; }
    public Share FoesHit { get; }
    public Key<Units.DamageKind>? FoesHitWith { get; }
    public Share FoesActFaster { get; }
    public Seq<TakesLess> TakeLess { get; }
    public Seq<HurtsBack> HurtBack { get; }
    public Share Regenerate { get; }
    public Share DrinkLife { get; }
    public Share? RiseWith { get; }
    private Share SquadSpeed { get; } = Share.All;
    private Time SlowUntil { get; }

    /// <summary>What the squad's own clock shows: in an ambush it is slow at first.</summary>
    public Time OnSquadClock(Time now) => now < SlowUntil ? now * SquadSpeed : now - SlowUntil + SlowUntil * SquadSpeed;

    /// <summary>When the squad's clock will show this.</summary>
    public Time WhenOnSquadClock(Time shown) => shown < SlowUntil * SquadSpeed ? shown / SquadSpeed : shown - SlowUntil * SquadSpeed + SlowUntil;

    private IEnumerable<T> Of<T>() where T : FoePart => _parts.OfType<T>();

    private static IEnumerable<Answered> Answers(Reading reading, Bout bout) =>
        from mod in bout.Mods
        let found = (from carrier in Enumerable.Range(0, bout.Squad.Count)
                     where bout.Squad[carrier].Item is not null
                     let item = reading.Def(bout.Squad[carrier].Item!.Value)
                     from answers in item.Does.OfType<Answers>()
                     where answers.Mod == mod
                     select new Answered(mod, new(Side.Squad, carrier), item.Key, answers)).FirstOrDefault()
        where found is not null
        select found;
}
