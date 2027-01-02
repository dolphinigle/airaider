using Misfits.Captives;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Prestige;
using Misfits.Records;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>How well known the company is, and the whole way there (concept-art.md, "The Prestige screens").</summary>
/// <param name="Earned">Which buildings give it, the most first. As the last count found it.</param>
/// <param name="Used">What it is set aside for, by building, the most first.</param>
/// <param name="Tiers">All of them, the lowest first.</param>
/// <param name="Now">Which of them the company holds. None: nobody has heard of it yet.</param>
public sealed record PrestigePageView(Amount Held, Amount InUse, Amount Free, Seq<PrestigeThere> Earned, Seq<PrestigeThere> Used, Seq<TierOnWall> Tiers, int? Now);

public sealed record PrestigeThere(Key<BuildingKind> Building, Line Name, int Tier, Amount HowMuch);

/// <param name="Order">It is the level of the world, too.</param>
/// <param name="Week">When it was reached for the first time. None: it never was.</param>
/// <param name="IsWaiting">What its first step gives comes with its news.</param>
public sealed record TierOnWall(Key<Tier> Key, Line Name, int Order, int? Week, bool IsWaiting, Seq<RungView> Rungs);

/// <summary>A step of the ladder.</summary>
/// <param name="Opens">What can be built from then on.</param>
/// <param name="IsPaid">It was reached once, and gave what it gives.</param>
public sealed record RungView(Key<Rung> Key, Amount At, Amount Manpower, Seq<LootView> Gives, Seq<Named<BuildingKind>> Opens, bool IsPaid);

/// <summary>What the last week reached for the first time.</summary>
/// <param name="Small">The steps that begin no tier, the lowest first: one sheet over the report shows them together.</param>
/// <param name="Tier">The highest new tier. None: there is no new one.</param>
public sealed record StepsReached(SmallSteps? Small, NewTier? Tier);

/// <param name="Of">The tier on whose paper they are printed.</param>
/// <param name="At">The highest of them.</param>
/// <param name="Manpower">None: they bring nobody.</param>
public sealed record SmallSteps(Key<Tier> Of, Amount At, Seq<LootView> Gives, Seq<Named<BuildingKind>> Opens, (Amount From, Amount To)? Manpower);

/// <param name="Was">The level of the world until now. None: nobody had heard of the company.</param>
/// <param name="Begun">All that were reached, the lowest first; this one is the last of them.</param>
/// <param name="Who">Everybody who is at home, the mercs first.</param>
public sealed record NewTier(Key<Tier> Key, Line Name, int? Was, int Level, (Amount From, Amount To)? Manpower, Seq<Key<Tier>> Begun, Seq<FaceView> Who);

public static class PrestigeShown
{
    private static readonly Derived<TheGame, PrestigePageView> Page = new("the Prestige menu's view", (reading, _) => All(reading));

    public static PrestigePageView PrestigePage(this Reading reading) => reading.Get(Page);

    private static PrestigePageView All(Reading reading)
    {
        Seq<PrestigeThere> Of(Func<Key<BuildingKind>, Amount> much) => reading.Buildings()
            .Select(building => new PrestigeThere(building.Kind, reading.BuildingName(building.Kind), building.Tier, much(building.Kind)))
            .Where(one => one.HowMuch > Amount.Zero).OrderByDescending(one => one.HowMuch).ToSeq();

        Seq<TierOnWall> tiers = reading.Tiers().Where(tier => tier.From is not null).Select(tier => OnWall(reading, tier)).ToSeq();
        return new(reading.Held(Holdings.Prestige), reading.InUse(Holdings.Prestige), reading.Free(Holdings.Prestige),
            Of(kind => reading.PrestigeOf(kind, reading.Output(kind))), Of(kind => reading.PrestigeHeldBy(kind)), tiers,
            reading.TierNow() is { From: not null } now ? tiers.Index().First(one => one.Item.Key == now.Key).Index : null);
    }

    /// <summary>None: the last week reached nothing new.</summary>
    public static StepsReached? StepsReached(this Reading reading)
    {
        if (reading.LastReport() is not { } report || report.Facts.OfType<RungReached>().Select(fact => reading.Def(fact.Rung)).ToSeq() is not { Count: > 0 } reached) return null;
        Seq<Tier> begun = report.Facts.OfType<TierReached>().Select(fact => reading.Def(fact.Tier)).ToSeq();
        Seq<Rung> small = reached.Where(rung => begun.All(tier => tier.From != rung.Key)).ToSeq();
        // The steps first, then what came with the tier: so the two sheets go on from each other.
        Amount from = reading.ManpowerLimit().Total - People(reached), between = from + People(small);
        return new(small.Count == 0 ? null : new(TierOf(reading, small[^1]).Key, small[^1].At, small.SelectMany(rung => Gives(reading, rung)).ToSeq(), small.SelectMany(rung => Opens(reading, rung)).ToSeq(), Moved(from, between)),
            begun.Count == 0 ? null : New(reading, begun, Moved(between, between + People(reached) - People(small))));
    }

    private static NewTier New(Reading reading, Seq<Tier> begun, (Amount, Amount)? manpower) =>
        new(begun[^1].Key, reading.NameOf(begun[^1].Key), begun[0].Order > 1 ? begun[0].Order - 1 : null, begun[^1].Order, manpower, begun.Select(tier => tier.Key).ToSeq(),
            reading.Mercs().Concat(reading.Thralls()).Select(reading.Face).ToSeq());

    private static (Amount, Amount)? Moved(Amount from, Amount to) => to > from ? (from, to) : null;

    private static Amount People(Seq<Rung> rungs) => rungs.Aggregate(Amount.Zero, (sum, rung) => sum + rung.Manpower);

    private static TierOnWall OnWall(Reading reading, Tier tier)
    {
        PaidRung? paid = reading.Paid(tier.From!.Value);
        return new(tier.Key, reading.NameOf(tier.Key), tier.Order, paid?.Week, paid is { IsWaiting: true }, reading.Rungs().Where(rung => TierOf(reading, rung) == tier).Select(rung => Shown(reading, rung)).ToSeq());
    }

    /// <summary>The one on whose row it stands.</summary>
    private static Tier TierOf(Reading reading, Rung rung) => reading.Tiers().Last(tier => tier.From is { } from && reading.Def(from).At <= rung.At);

    private static RungView Shown(Reading reading, Rung rung) => new(rung.Key, rung.At, rung.Manpower, Gives(reading, rung), Opens(reading, rung), reading.Paid(rung.Key) is not null);

    private static Seq<Named<BuildingKind>> Opens(Reading reading, Rung rung) => rung.Opens.Select(kind => new Named<BuildingKind>(kind, reading.BuildingName(kind))).ToSeq();

    private static Seq<LootView> Gives(Reading reading, Rung rung)
    {
        // As it is given: while nobody can be held, a captive comes as a recruit.
        bool takesCaptives = reading.Able<HoldsCaptives>().Count > 0;
        return rung.Gives.SelectMany(gift => gift switch
        {
            AddCovered find => [LootView.Of(reading, new CoveredLoot(new(find.Kind == FindKind.Captive && !takesCaptives ? FindKind.Recruit : find.Kind, find.Star), reading.RarityOf(find.Kind, find.Star)))],
            GiveItem give when new Item(give.Item, give.Star, give.Skill) is var item => [LootView.Of(reading, new ItemLoot(item, reading.RarityOf(item)))],
            Gain gain => gain.What.Select(price => LootView.Of(reading, new HoldingLoot(price.What, price.HowMuch, reading.Defs<Good>().FirstOrDefault(good => Holdings.Of(good.Key) == price.What) is { } good ? reading.RarityOf(good) : null))),
            _ => Enumerable.Empty<LootView>(),
        }).ToSeq();
    }
}
