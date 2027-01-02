using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Prestige;

/// <summary>At least this well known, as it stands now.</summary>
public sealed record TierAtLeast(Key<Tier> Tier) : Condition;

/// <summary>Once at least, whatever became of the Prestige since.</summary>
public sealed record RungWasReached(Key<Rung> Rung) : Condition;

/// <summary>The rungs, and what they bring: rewards once, people and a harder world for as long as they are reached.</summary>
public static class Ladder
{
    private static readonly Derived<TheGame, Seq<Rung>> InOrder = new("the ladder", (reading, _) => reading.Defs<Rung>().OrderBy(rung => rung.At).ToSeq());
    private static readonly Derived<TheGame, Seq<Tier>> TiersInOrder = new("tiers", (reading, _) => reading.Defs<Tier>().OrderBy(tier => tier.Order).ToSeq());
    private static readonly Derived<TheGame, Tier> Now = new("tier of the company", (reading, _) => reading.Tiers().Last(tier => tier.From is not { } from || IsReached(reading, reading.Def(from))));

    /// <summary>All rungs, the lowest first.</summary>
    public static Seq<Rung> Rungs(this Reading reading) => reading.Get(InOrder);

    public static Seq<Tier> Tiers(this Reading reading) => reading.Get(TiersInOrder);

    /// <summary>None: it was never reached.</summary>
    public static PaidRung? Paid(this Reading reading, Key<Rung> rung) => reading.Row(PrestigeState.Rungs.Table, rung);

    /// <summary>The next one that gives something. None: all were reached once.</summary>
    public static Rung? NextRung(this Reading reading) => reading.Rungs().FirstOrDefault(rung => reading.Paid(rung.Key) is null);

    /// <summary>It falls when Prestige falls.</summary>
    public static Tier TierNow(this Reading reading) => reading.Get(Now);

    /// <summary>The highest that was ever reached.</summary>
    public static Tier BestTier(this Reading reading) => reading.Tiers().Last(tier => tier.From is not { } from || reading.Paid(from) is not null);

    /// <summary>Those whose first reward waits for their event, the lowest first.</summary>
    public static Seq<Key<Tier>> TiersWaiting(this Reading reading) => reading.Tiers().Where(tier => tier.From is { } from && reading.Paid(from) is { IsWaiting: true }).Select(tier => tier.Key).ToSeq();

    /// <summary>The one a company's first week brings it.</summary>
    public static bool IsFirstReached(this Reading reading, Key<Tier> tier) => reading.Def(tier).Order == 1;

    /// <summary>A company begins: what a rung opens can't be built before.</summary>
    public static void CloseWhatRungsOpen(this Change change)
    {
        foreach (Rung rung in change.Now.Rungs())
            foreach (Key<BuildingKind> building in rung.Opens) change.Close(building, Line.Of("prestige/opens-at", ("at", rung.At)));
    }

    /// <summary>Why no place can be opened and no room added yet (D-1103 points 4676, 4677). None: they can.</summary>
    public static Refusal? WhyNotGrow(this Reading reading) =>
        reading.Rungs().FirstOrDefault(rung => rung.LetsTheFortGrow && reading.Paid(rung.Key) is null) is { } rung ? Refusal.Because("prestige/opens-at", ("at", rung.At)) : null;

    /// <summary>What a step gives, as it is given now: while nobody can be held, a captive comes as a recruit.</summary>
    public static Seq<Loot> GivesOf(this Reading reading, Rung rung) => rung.Gives.SelectMany(gift => gift switch
    {
        AddCovered find when KindNow(reading, find.Kind) is var kind => [new CoveredLoot(new(kind, find.Star), reading.RarityOf(find.Kind, find.Star))],
        GiveItem give when new Item(give.Item, give.Star, give.Skill) is var item => [new ItemLoot(item, reading.RarityOf(item))],
        Gain gain => gain.What.Select(price => new HoldingLoot(price.What, price.HowMuch, reading.GoodOf(price.What) is { } good ? reading.RarityOf(good) : null)),
        _ => Enumerable.Empty<Loot>(),
    }).ToSeq();

    /// <summary>The rung that must be reached before the building can be raised to this tier. None: nothing holds it back, or not any more.</summary>
    public static Rung? HoldsBack(this Reading reading, TierOfBuilding tier) => reading.Rungs().FirstOrDefault(rung => rung.OpensTiers.Contains(tier) && reading.Paid(rung.Key) is null);

    internal static Refusal? WhyNotRaise(Reading reading, RaiseTier raise) =>
        reading.Standing(raise.Building) is { } building && reading.HoldsBack(new(raise.Building, building.Tier + 1)) is { } rung ? Refusal.Because("prestige/opens-at", ("at", rung.At)) : null;

    /// <summary>With its event.</summary>
    public static void GiveTierReward(this Change change, Key<Tier> tier)
    {
        if (change.Now.Def(tier).From is not { } from || change.Now.Paid(from) is not { IsWaiting: true } paid) throw new InvalidOperationException($"Nothing waits for {tier}.");
        change.Put(PrestigeState.Rungs, from, paid with { IsWaiting = false });
        change.Give(change.Now.Def(from));
    }

    /// <summary>How many its rungs carry. Somebody on a quest costs none of them, and neither does a week of grace.</summary>
    internal static IEnumerable<Bonus> Give(Reading reading, Stat stat)
    {
        if (stat == WorkModule.Manpower && reading.ManpowerOfRungs(rung => reading.Of(PrestigeState.Renown.Part).OnGrace || IsReached(reading, rung)) is { Hundredths: > 0 } more)
            yield return new(Line.Of("prestige/ladder"), new WholeGame()) { Plus = more.Hundredths };
        if (stat == FindsModule.WorldLevel && reading.TierNow() is { Order: > 1 } tier)
            yield return new(reading.NameOf(tier.Key), new WholeGame()) { Plus = Amount.Of(tier.Order - 1).Hundredths };
    }

    /// <summary>Too little is left for people whom it once carried.</summary>
    internal static bool CarriesFewer(this Reading reading) => reading.ManpowerOfRungs(rung => IsReached(reading, rung)) < reading.ManpowerOfRungs(_ => true);

    /// <summary>All that are reached for the first time, in order.</summary>
    internal static void PayRungs(this Change change)
    {
        Amount held = change.Now.Held(Holdings.Prestige);
        while (change.Now.NextRung() is { } rung && rung.At <= held)
        {
            Tier? begins = change.Now.Tiers().FirstOrDefault(tier => tier.From == rung.Key);
            change.Put(PrestigeState.Rungs, rung.Key, new(change.Now.Week(), IsWaiting: begins is not null));
            foreach (Key<BuildingKind> building in rung.Opens) change.Open(building);
            change.Tell(new RungReached(rung.Key, IsWaiting: begins is not null));
            if (begins is null) change.Give(rung);
            else change.Tell(new TierReached(begins.Key));
        }
    }

    private static void Give(this Change change, Rung rung)
    {
        Seq<Lean> ours = rung.IsOfOurCountry && change.Now.FactionAtHome() is { } faction ? change.Now.LeansOf(faction) : [];
        Seq<Effect> gives = rung.Gives.Select(gift => gift is AddCovered find ? find with { Kind = KindNow(change.Now, find.Kind), Leans = [.. find.Leans, .. ours] } : gift).ToSeq();
        change.Do(gives, Cast.Nobody, Line.Of("prestige/rung", ("at", rung.At)));
    }

    private static FindKind KindNow(Reading reading, FindKind kind) => kind == FindKind.Captive && reading.Able<HoldsCaptives>().Count == 0 ? FindKind.Recruit : kind;

    private static Amount ManpowerOfRungs(this Reading reading, Func<Rung, bool> counts) =>
        reading.Rungs().Where(rung => reading.Paid(rung.Key) is not null && counts(rung)).Aggregate(Amount.Zero, (sum, rung) => sum + rung.Manpower);

    private static bool IsReached(Reading reading, Rung rung) => reading.Paid(rung.Key) is not null && rung.At <= reading.PrestigeAtHome();
}
