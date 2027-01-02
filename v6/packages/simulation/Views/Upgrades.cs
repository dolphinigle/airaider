using Misfits.Core;
using Misfits.Fort;
using Misfits.NewGame;
using Misfits.Prestige;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Work;

namespace Misfits.Views;

public enum UpgradeState
{
    /// <summary>It is bought, all of it that this tier gives.</summary>
    Bought,
    CanBuy,
    /// <summary>Gold, Prestige or goods for it are missing.</summary>
    Short,
    /// <summary>Something else comes first: another upgrade, a faction's plan.</summary>
    Waits,
    /// <summary>The building's tier is too low.</summary>
    Later,
}

public enum UpgradeSort { Good, Toggle, Seat, Supplies, Auto, Room, GoldLevel, Tier, Own }

/// <summary>Something to buy for a building, or bought.</summary>
/// <param name="Kind">None: it is no row of the content, as Auto, the gold levels and the next tier.</param>
/// <param name="Good">What it lets the building make, or what it uses up.</param>
/// <param name="Has">How many are bought of those this tier gives.</param>
/// <param name="Of">How many this tier gives. None: as many as one likes.</param>
/// <param name="Price">Of the next one. Nothing, where none is left.</param>
/// <param name="WhyNot">Why it can't be bought now.</param>
/// <param name="Does">Buys it.</param>
/// <param name="BuysMissing">Buys on the market what it lacks, and then it.</param>
/// <param name="Undo">Gives back the Prestige it holds.</param>
public sealed record UpgradeView(UpgradeSort Sort, Key<UpgradeKind>? Kind, Line Name, Named<Good>? Good, int Has, int? Of, UpgradeState State, Seq<PriceView> Price, Line? WhyNot, Command? Does, BuysMissingView? BuysMissing, Command? Undo)
{
    /// <summary>The company's own flag is its picture. None: it has another.</summary>
    public FlagView? Flag { get; init; }
}

/// <param name="Gold">What the missing goods cost there.</param>
public sealed record BuysMissingView(Command Does, Amount Gold);

/// <summary>A tier of a building with all that comes with it.</summary>
/// <param name="Raise">Only of the next one.</param>
public sealed record TierView(int Tier, Line Name, bool IsReached, UpgradeView? Raise, Seq<UpgradeView> Upgrades)
{
    /// <summary>What comes with the next tier by itself. None: only its upgrades.</summary>
    public Line? Brings { get; init; }
}

/// <summary>The page Upgrades.</summary>
/// <param name="GoldLevel">None: this building has none.</param>
public sealed record UpgradesView(Seq<TierView> Tiers, UpgradeView? GoldLevel)
{
    /// <summary>How many could be bought now. A place for one more worker is bought beside the workers (point 4380).</summary>
    public int CanBuy => All().Count(upgrade => upgrade.State == UpgradeState.CanBuy && upgrade.Sort != UpgradeSort.Seat);

    public IEnumerable<UpgradeView> All() => Tiers.SelectMany(tier => tier.Raise is { } raise ? tier.Upgrades.Prepend(raise) : tier.Upgrades).Concat(GoldLevel is { } level ? [level] : []);
}

public static class UpgradesShown
{
    private static readonly UpgradeSort[] InOrder = [UpgradeSort.Seat, UpgradeSort.Good, UpgradeSort.Toggle, UpgradeSort.Own, UpgradeSort.Supplies, UpgradeSort.Auto, UpgradeSort.Room];

    /// <summary>What can't change as the game goes on.</summary>
    private static readonly Derived<Key<BuildingKind>, Seq<UpgradeKind>> Kinds = new("upgrades of a building", (reading, building) => reading.Defs<UpgradeKind>().Where(kind => kind.Building == building).OrderBy(kind => kind.Key).ToSeq());

    private static readonly Derived<Key<BuildingKind>, UpgradesView> All = new("upgrades by tier", (reading, building) => new(Tiers(reading, reading.Standing(building)!).ToSeq(), GoldLevel(reading, reading.Standing(building)!)));

    public static UpgradesView UpgradesView(this Reading reading, Key<BuildingKind> building) => reading.Get(All, building);

    /// <summary>The places that could be bought at a job, the next one of each.</summary>
    public static Seq<UpgradeView> SeatsForSale(this UpgradesView view) => view.Tiers.SelectMany(tier => tier.Upgrades).Where(upgrade => upgrade.Sort == UpgradeSort.Seat && upgrade.State is not (UpgradeState.Bought or UpgradeState.Later))
        .DistinctBy(upgrade => upgrade.Kind).ToSeq();

    private static IEnumerable<TierView> Tiers(Reading reading, Building building)
    {
        BuildingKind kind = reading.Def(building.Kind);
        for (int tier = 1; tier <= kind.HighestTier; tier++)
        {
            int of = tier;
            UpgradeView? raise = tier != building.Tier + 1 ? null : For(reading, new RaiseTier(building.Kind), UpgradeSort.Tier, null, reading.NameAtTier(building.Kind, tier), null, 0, 1, isLater: false);
            IEnumerable<UpgradeView> upgrades = reading.Get(Kinds, building.Kind).Select(upgrade => InTier(reading, building, upgrade, of)).OfType<UpgradeView>();
            if (kind.HasTiles) upgrades = upgrades.Concat(reading.The<FortNumbers>().Auto.Index().Where(auto => auto.Item.Tier == of).Select(auto => Auto(reading, building, auto.Index, auto.Item)));
            if (tier == 1) upgrades = upgrades.Concat(FromTheStart(reading, building.Kind));
            yield return new(tier, reading.NameAtTier(building.Kind, tier), tier <= building.Tier, raise, upgrades.OrderBy(upgrade => Array.IndexOf(InOrder, upgrade.Sort)).ThenBy(upgrade => upgrade.Kind is not null).ToSeq())
            {
                Brings = raise is not null && kind.Can.OfType<SellsGoods>().Any() && reading.GoodsAtStallTier(tier) is > 0 and var goods ? Line.Of("fort-page/inside/more-goods", ("goods", Amount.Of(goods))) : null,
            };
        }
    }

    /// <summary>The goods it can make without any upgrade stand there as bought.</summary>
    private static IEnumerable<UpgradeView> FromTheStart(Reading reading, Key<BuildingKind> building) =>
        reading.Defs<Recipe>().Where(way => way.Building == building && way.UnlockedBy is null).OrderBy(way => way.Order).Select(way => reading.GoodOf(way.Makes)?.Key).OfType<Key<Good>>().Distinct()
            .Select(good => new UpgradeView(UpgradeSort.Good, null, reading.NameOf(good), new(good, reading.NameOf(good)), 1, 1, UpgradeState.Bought, [], null, null, null, null));

    /// <summary>What an upgrade has to give at one tier: of places at a job, some come with each. None: nothing.</summary>
    private static UpgradeView? InTier(Reading reading, Building building, UpgradeKind kind, int tier)
    {
        int bought = reading.Upgrade(kind.Key)?.Copies ?? 0, before = 0, of = 0;
        for (int copy = 1; copy <= kind.Copies; copy++)
        {
            if (kind.TierOf(copy) < tier) before++;
            else if (kind.TierOf(copy) == tier) of++;
        }
        if (of == 0) return null;
        UpgradeSort sort = kind.Group switch
        {
            UpgradeGroup.Makes => UpgradeSort.Good,
            UpgradeGroup.WorkToggle or UpgradeGroup.NeedToggle => UpgradeSort.Toggle,
            UpgradeGroup.Seat => UpgradeSort.Seat,
            UpgradeGroup.Supplies => UpgradeSort.Supplies,
            UpgradeGroup.Room => UpgradeSort.Room,
            _ => UpgradeSort.Own,
        };
        Named<Good>? good = kind.Good is { } uses ? new(uses, reading.NameOf(uses)) : null;
        bool isUndone = reading.Upgrade(kind.Key)?.Toggle is { IsUndone: true };
        int has = kind.IsEndless ? bought : isUndone ? 0 : Math.Clamp(bought - before, 0, of);
        UpgradeView all = For(reading, new BuyUpgrade(kind.Key), sort, kind.Key, reading.UpgradeName(kind.Key), good, has, kind.IsEndless ? null : of, isLater: building.Tier < tier,
            undo: reading.Refuse(new Undo(kind.Key)) is null ? new Undo(kind.Key) : null);
        return kind.Can.OfType<ChangesNameAndFlag>().Any() ? all with { Flag = reading.FlagView(reading.CompanyFlag()) } : all;
    }

    /// <param name="before">So many steps of Auto come before this one. The command buys the next, so only that one may be pressed.</param>
    private static UpgradeView Auto(Reading reading, Building building, int before, AutoNumbers auto)
    {
        Line name = before == 0 ? Line.Of("fort-page/inside/auto") : Line.Of("fort-page/inside/auto-limits");
        bool isLater = building.Tier < auto.Tier;
        return building.AutoLevel >= before ? For(reading, new BuyAuto(building.Kind), UpgradeSort.Auto, null, name, null, building.AutoLevel > before ? 1 : 0, 1, isLater)
            : new(UpgradeSort.Auto, null, name, null, 0, 1, isLater ? UpgradeState.Later : UpgradeState.Waits, BuildShown.Price(reading, new() { Pays = [new(Holdings.Gold, auto.Gold)] }), Line.Of("fort-page/inside/auto-first"), null, null, null);
    }

    private static UpgradeView? GoldLevel(Reading reading, Building building)
    {
        if (!reading.Def(building.Kind).HasGoldLevels) return null;
        GoldLevelNumbers numbers = reading.The<FortNumbers>().GoldLevels;
        return For(reading, new RaiseGoldLevel(building.Kind), UpgradeSort.GoldLevel, null, reading.WordOf(building.Kind, "gold-level"), null, building.GoldLevels, numbers.Most, isLater: building.Tier < numbers.FromTier);
    }

    private static UpgradeView For(Reading reading, Command buy, UpgradeSort sort, Key<UpgradeKind>? kind, Line name, Named<Good>? good, int has, int? of, bool isLater, Command? undo = null)
    {
        if (of is { } most && has >= most) return new(sort, kind, name, good, has, of, UpgradeState.Bought, [], null, null, null, undo);
        Line? whyNot = reading.Refuse(buy)?.Why;
        Seq<PriceView> price = BuildShown.Price(reading, reading.CostOf(buy));
        // Until its step of the ladder is reached it doesn't matter what it costs.
        Rung? holdsBack = buy is RaiseTier { Building: var raised } ? reading.HoldsBack(new(raised, reading.Standing(raised)!.Tier + 1)) : null;
        if (holdsBack is not null) whyNot = Line.Of("prestige/opens-at", ("at", holdsBack.At));
        bool isShort = holdsBack is null && price.Any(one => one.IsShort);
        UpgradeState state = isLater ? UpgradeState.Later : whyNot is null ? UpgradeState.CanBuy : isShort ? UpgradeState.Short : UpgradeState.Waits;
        BuysMissingView? buys = state == UpgradeState.Short ? reading.BuysMissing(buy) : null;
        return new(sort, kind, name, good, has, of, state, price, whyNot, whyNot is null ? buy : null, buys, undo);
    }
}
