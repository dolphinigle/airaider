using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Fort;

public sealed record UpgradeIsBought(Key<UpgradeKind> Upgrade) : Condition
{
    public int Copies { get; init; } = 1;
}

/// <summary>So many upgrades of these groups are bought, whatever they are.</summary>
public sealed record SomeUpgrades(Seq<UpgradeGroup> Of) : Condition
{
    public int AtLeast { get; init; } = 1;
    /// <summary>Only for these. None: for any.</summary>
    public Seq<Key<BuildingKind>> For { get; init; } = [];
    /// <summary>All of them for the same.</summary>
    public bool InOneBuilding { get; init; }
}

/// <summary>An upgrade keeps Prestige in use.</summary>
public sealed record AnUpgradeHoldsPrestige : Condition;

/// <summary>An upgrade could be had for what stands now, and the free Prestige isn't enough for it.</summary>
public sealed record PrestigeIsShort : Condition;

/// <summary>Bought, not undone and switched on.</summary>
public sealed record ToggleIsOn(Key<UpgradeKind> Toggle) : Condition;

/// <summary>What is bought for a building once it stands: upgrades, toggles and gold levels.</summary>
public static class Upgrading
{
    /// <summary>In the order in which they do their work: by tier.</summary>
    private static readonly Derived<Key<BuildingKind>, Seq<Upgrade>> OfBuilding = new("upgrades bought for a building", (reading, building) => reading.UpgradesFor(building)
        .Where(kind => reading.Upgrade(kind.Key) is not null).OrderBy(kind => kind.Tier).ThenBy(kind => kind.Key)
        .Select(kind => reading.Upgrade(kind.Key)!).ToSeq());

    /// <summary>Nothing, when it was never bought.</summary>
    public static Upgrade? Upgrade(this Reading reading, Key<UpgradeKind> upgrade) => reading.Row(FortState.Upgrades.Table, upgrade);

    /// <summary>An undone toggle isn't there.</summary>
    public static bool HasUpgrade(this Reading reading, Key<UpgradeKind> upgrade) => reading.Upgrade(upgrade) is { Toggle: not { IsUndone: true } };

    public static Seq<Upgrade> UpgradesOf(this Reading reading, Key<BuildingKind> building) => reading.Get(OfBuilding, building);

    /// <summary>Those that use their good up this week, if it is there.</summary>
    public static Seq<Upgrade> RunningToggles(this Reading reading, Key<BuildingKind> building) => reading.UpgradesOf(building).Where(upgrade => upgrade.Toggle is { Runs: true }).ToSeq();

    /// <summary>Those it has, or will have on the day it is built.</summary>
    public static int SeatsNowOrAtFirst(this Reading reading, Key<BuildingKind> building, Job job) => reading.Standing(building) is null ? job.Seats : reading.Seats(building, job);

    /// <summary>How many can do this job here.</summary>
    public static int Seats(this Reading reading, Key<BuildingKind> building, Job job) => reading.Standing(building) is null ? 0
        : job.Seats + reading.UpgradesOf(building).Where(upgrade => reading.Def(upgrade.Kind).Job == job.Name).Sum(upgrade => upgrade.Copies);

    public static Line UpgradeName(this Reading reading, Key<UpgradeKind> upgrade)
    {
        UpgradeKind kind = reading.Def(upgrade);
        if (kind.HasOwnName) return reading.NameOf(upgrade);
        return kind.Group switch
        {
            UpgradeGroup.Makes => reading.NameOf(kind.Good!.Value),
            UpgradeGroup.Seat => Line.Of("fort/one-more", ("job", Line.Of($"fort/buildings/{kind.Building}/{BuildingKind.NameOf(new Job(kind.Job!))}"))),
            UpgradeGroup.Room => Line.Of("fort/one-more-room"),
            UpgradeGroup.Supplies => kind.Tier < BuildingKind.PlayedTiers ? Line.Of("fort/fine-supplies") : Line.Of("fort/lavish-supplies"),
            _ => Line.Of("fort/faction-upgrade"),
        };
    }

    internal static void Add(Registry to)
    {
        to.Sells<BuyUpgrade>(WhyNotBuy, (reading, buy) => PriceOf(reading, reading.Def(buy.Upgrade)), (reading, buy) => Line.Of("fort/bought", ("what", reading.UpgradeName(buy.Upgrade))), Buy);
        to.Command<Undo>(
            (reading, undo) => WhyNotSwitch(reading, undo.Toggle) ?? (reading.Upgrade(undo.Toggle)!.Holds.Count == 0 ? Refusal.Because("fort/holds-no-prestige") : null),
            (change, undo) =>
            {
                Upgrade upgrade = change.Now.Upgrade(undo.Toggle)!;
                foreach (Id<SetAside> held in upgrade.Holds) change.Release(held);
                change.Put(FortState.Upgrades, undo.Toggle, upgrade with { Holds = [], Toggle = upgrade.Toggle! with { IsUndone = true } });
                change.Tell(new ToggleUndone(undo.Toggle));
            });
        to.Command<Switch>((reading, turn) => WhyNotSwitch(reading, turn.Toggle), (change, turn) =>
        {
            SetToggle(change, turn.Toggle, toggle => toggle with { IsOn = turn.IsOn });
            change.Tell(new ToggleSwitched(turn.Toggle, turn.IsOn));
        });
        to.Command<SetStep>(
            (reading, set) => WhyNotSwitch(reading, set.Toggle) ?? (set.Step < reading.Def(set.Toggle).Tier || set.Step > HighestStep(reading, reading.Def(set.Toggle)) ? Refusal.Because("fort/no-such-step") : null),
            (change, set) => SetToggle(change, set.Toggle, toggle => toggle with { Step = set.Step }));
        to.Sells<RaiseGoldLevel>(WhyNotGoldLevel, (reading, raise) => NextGoldLevel(reading, raise.Building), (reading, raise) => Line.Of("fort/bought", ("what", Line.Of($"fort/buildings/{raise.Building}/gold-level"))), (change, raise, held) =>
        {
            Building building = change.Now.Standing(raise.Building)!;
            change.Put(FortState.Buildings, raise.Building, building with { GoldLevels = building.GoldLevels + 1, Holds = held is { } id ? [.. building.Holds, id] : building.Holds });
            change.Tell(new GoldLevelRaised(raise.Building, building.GoldLevels + 1));
        });
        to.Offer<Key<BuildingKind>>((reading, building) =>
        [
            .. reading.UpgradesFor(building).Where(kind => kind.Group != UpgradeGroup.Room).Select(kind => new BuyUpgrade(kind.Key)),
            .. reading.UpgradesOf(building).Where(upgrade => upgrade.Toggle is not null).Select(upgrade => new Undo(upgrade.Kind)),
            .. reading.Def(building).HasGoldLevels ? [new RaiseGoldLevel(building)] : Array.Empty<Command>(),
        ]);
        to.Condition<UpgradeIsBought>((reading, asked, _) => reading.HasUpgrade(asked.Upgrade) && reading.Upgrade(asked.Upgrade)!.Copies >= asked.Copies);
        to.Condition<SomeUpgrades>(HasSome);
        to.Condition<AnUpgradeHoldsPrestige>((reading, _, _) => reading.Of(FortState.Upgrades.Table).Values.Any(upgrade => upgrade.Holds.Count > 0));
        to.Condition<PrestigeIsShort>((reading, _, _) => reading.Free(Holdings.Prestige) is var free && reading.Buildings().SelectMany(building => reading.UpgradesFor(building.Kind))
            .Any(kind => PriceOf(reading, kind).Holds.Any(held => held.What == Holdings.Prestige && held.HowMuch > free) && WhyNotBuy(reading, new(kind.Key)) is null));
        to.Condition<ToggleIsOn>((reading, asked, _) => reading.Upgrade(asked.Toggle)?.Toggle is { Runs: true });
    }

    private static bool HasSome(Reading reading, SomeUpgrades asked, Cast nobody)
    {
        IEnumerable<int> byBuilding = reading.Buildings().Where(building => asked.For.Count == 0 || asked.For.Contains(building.Kind))
            .Select(building => reading.UpgradesOf(building.Kind).Count(upgrade => reading.HasUpgrade(upgrade.Kind) && asked.Of.Contains(reading.Def(upgrade.Kind).Group)));
        return (asked.InOneBuilding ? byBuilding.DefaultIfEmpty().Max() : byBuilding.Sum()) >= asked.AtLeast;
    }

    private static void Buy(Change change, BuyUpgrade buy, Id<SetAside>? held)
    {
        UpgradeKind kind = change.Now.Def(buy.Upgrade);
        Upgrade before = change.Now.Upgrade(buy.Upgrade) ?? new(buy.Upgrade, Copies: 0, Holds: []);
        // Bought back, a toggle runs at the step it had.
        Toggle? toggle = !kind.IsToggle ? null : before.Toggle is { } undone ? undone with { IsOn = true, IsUndone = false } : new(IsOn: true, HighestStep(change.Now, kind), IsUndone: false);
        Upgrade bought = before with { Copies = before.Toggle is null ? before.Copies + 1 : before.Copies, Holds = held is { } id ? [.. before.Holds, id] : before.Holds, Toggle = toggle };
        change.Put(FortState.Upgrades, buy.Upgrade, bought);
        if (kind.Group == UpgradeGroup.Supplies)
            foreach (Upgrade upgrade in change.Now.UpgradesOf(kind.Building))
                if (change.Now.Def(upgrade.Kind) is { Group: UpgradeGroup.WorkToggle } lifted && lifted.Tier < kind.Tier) SetToggle(change, upgrade.Kind, one => one with { Step = kind.Tier });
        change.Tell(new UpgradeBought(buy.Upgrade, bought.Copies));
    }

    private static Refusal? WhyNotBuy(Reading reading, BuyUpgrade buy)
    {
        UpgradeKind kind = reading.Def(buy.Upgrade);
        if (kind.Group == UpgradeGroup.Room) return Refusal.Because("fort/room-needs-place");
        if (reading.Standing(kind.Building) is not { } building) return Refusal.Because("fort/not-built");
        Upgrade? bought = reading.Upgrade(buy.Upgrade);
        if (bought?.Toggle is { IsUndone: true }) return null;
        if (bought is not null && !kind.IsEndless && bought.Copies >= kind.Copies) return Refusal.Because("fort/all-bought");
        int tier = kind.TierOf((bought?.Copies ?? 0) + 1);
        if (building.Tier < tier) return Refusal.Because("fort/needs-tier", ("tier", Amount.Of(tier)));
        return kind.After is { } after && !reading.HasUpgrade(after) ? Refusal.Because("fort/needs-first", ("buildings", reading.UpgradeName(after))) : null;
    }

    private static Cost PriceOf(Reading reading, UpgradeKind kind)
    {
        if (reading.Upgrade(kind.Key) is not { } bought) return kind.CostOf(1);
        if (bought.Toggle is { IsUndone: true }) return new() { Holds = kind.CostOf(1).Holds };
        return kind.IsEndless || bought.Copies < kind.Copies ? kind.CostOf(bought.Copies + 1) : Cost.Nothing;
    }

    private static Refusal? WhyNotSwitch(Reading reading, Key<UpgradeKind> toggle) => reading.Upgrade(toggle) switch
    {
        null => Refusal.Because("fort/not-bought"),
        { Toggle: null } => Refusal.Because("fort/no-switch"),
        { Toggle.IsUndone: true } => Refusal.Because("fort/undone"),
        _ => null,
    };

    /// <summary>What meets a need gives one thing to each, so it has no steps.</summary>
    public static int HighestStep(this Reading reading, UpgradeKind toggle) => toggle.Group == UpgradeGroup.NeedToggle ? toggle.Tier : reading.UpgradesOf(toggle.Building)
        .Select(upgrade => reading.Def(upgrade.Kind)).Where(kind => kind.Group == UpgradeGroup.Supplies).Select(kind => kind.Tier)
        .Append(toggle.Tier).Max();

    private static void SetToggle(Change change, Key<UpgradeKind> toggle, Func<Toggle, Toggle> to)
    {
        Upgrade upgrade = change.Now.Upgrade(toggle)!;
        change.Put(FortState.Upgrades, toggle, upgrade with { Toggle = to(upgrade.Toggle!) });
    }

    private static Refusal? WhyNotGoldLevel(Reading reading, RaiseGoldLevel raise)
    {
        GoldLevelNumbers numbers = reading.The<FortNumbers>().GoldLevels;
        if (reading.Standing(raise.Building) is not { } building) return Refusal.Because("fort/not-built");
        if (!reading.Def(raise.Building).HasGoldLevels) return Refusal.Because("fort/no-gold-levels");
        if (building.GoldLevels >= numbers.Most) return Refusal.Because("fort/all-bought");
        return building.Tier < numbers.FromTier ? Refusal.Because("fort/needs-tier", ("tier", Amount.Of(numbers.FromTier))) : null;
    }

    private static Cost NextGoldLevel(Reading reading, Key<BuildingKind> building) =>
        reading.Standing(building) is { } standing && reading.The<FortNumbers>().GoldLevels is var numbers && standing.GoldLevels < numbers.Most && reading.Def(building) is { HasGoldLevels: true } kind
            ? numbers.CostOf(standing.GoldLevels + 1, kind.HoldsPrestige) : Cost.Nothing;
}
