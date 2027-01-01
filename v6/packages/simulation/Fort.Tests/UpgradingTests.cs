using Misfits.Core;
using Misfits.Stock;
using Misfits.Testing;
using Xunit;
using static Misfits.Fort.Tests.FortGame;

namespace Misfits.Fort.Tests;

public sealed class UpgradingTests
{
    private static readonly SomeUpgrades Toggles = new([UpgradeGroup.WorkToggle]);
    private static readonly Key<UpgradeKind> Manure = new("farm/manure-cart"), WeedKiller = new("farm/weed-killer"), Fine = new("farm/supplies-3"), Lavish = new("farm/supplies-4"), Grain = new("farm/grain"),
        Farmer = new("farm/seat-farmer"), Vaults = new("warehouse/hundred-lock-vault");

    [Fact]
    public void AToggleHoldsPrestigeAndIsOnWhenBought()
    {
        TestGame game = Started().With(Farm, 2);
        Assert.Equal([new UpgradeBought(Manure, 1)], game.PaysExactly(new BuyUpgrade(Manure), ("gold", 56), ("fertilizer", 7.37), ("planks", 7.37), ("prestige", 9)));
        Assert.Equal(new Toggle(IsOn: true, Step: 2, IsUndone: false), game.Now.Upgrade(Manure)!.Toggle);
        Assert.Equal((Much(9), [Manure]), (game.Now.PrestigeHeldBy(Farm), game.Now.RunningToggles(Farm).Select(upgrade => upgrade.Kind).ToSeq()));
        Assert.Equal("fort/all-bought", game.Refused(new BuyUpgrade(Manure)));
    }

    [Fact]
    public void AnUndoneToggleComesBackForItsPrestigeAlone()
    {
        TestGame game = Rich();
        game.Must(new Build(Farm, At(3, 0)));
        game.Must(new RaiseTier(Farm)); // holds 4
        game.Must(new BuyUpgrade(Manure)); // and 9 more
        game.Hold(("prestige", 12), ("gold", 0), ("fertilizer", 0), ("planks", 0));
        Assert.Equal((Much(13), Much(-1)), (game.Now.InUse(Holdings.Prestige), game.Now.Free(Holdings.Prestige)));

        Assert.Equal([new ToggleUndone(Manure)], game.Must(new Undo(Manure))); // that is what it is for: when Prestige is short
        Assert.Equal((Much(4), Much(8)), (game.Now.InUse(Holdings.Prestige), game.Now.Free(Holdings.Prestige)));
        Assert.Equal((false, 0), (game.Now.HasUpgrade(Manure), game.Now.RunningToggles(Farm).Count));
        foreach (Command command in new Command[] { new Undo(Manure), new Switch(Manure, IsOn: true), new SetStep(Manure, 2) }) Assert.Equal("fort/undone", game.Refused(command));

        Assert.Equal("stock/short-of", game.Refused(new BuyUpgrade(Manure))); // 9 needed, 8 free
        game.Hold(("prestige", 13));
        game.Must(new BuyUpgrade(Manure));
        Assert.Equal((Amount.Zero, true, 1), (game.Now.Free(Holdings.Prestige), game.Now.HasUpgrade(Manure), game.Now.Upgrade(Manure)!.Copies));
    }

    [Fact]
    public void WhatHoldsNoPrestigeOnlySwitches()
    {
        TestGame game = Rich().With(new("bathhouse"), 1);
        Key<UpgradeKind> scrub = new("bathhouse/salt-scrub");
        Assert.Equal("fort/not-bought", game.Refused(new Undo(scrub)));
        game.Must(new BuyUpgrade(scrub));
        Assert.Equal("fort/holds-no-prestige", game.Refused(new Undo(scrub)));
        Assert.Equal("fort/no-such-step", game.Refused(new SetStep(scrub, 2)));
        Assert.True(game.Now.Holds([new ToggleIsOn(scrub)], Cast.Nobody));
        game.Must(new Switch(scrub, IsOn: false));
        Assert.Empty(game.Now.RunningToggles(new("bathhouse")));
        Assert.Equal((false, true), (game.Now.Holds([new ToggleIsOn(scrub)], Cast.Nobody), game.Now.Holds([new UpgradeIsBought(scrub)], Cast.Nobody)));
        game.Must(new Switch(scrub, IsOn: true));
        Assert.Single(game.Now.RunningToggles(new("bathhouse")));
    }

    [Fact]
    public void ATierAGoodAndAGoldLevelStayForGood()
    {
        TestGame game = Rich().With(Farm, 2);
        game.Must(new BuyUpgrade(Grain));
        Assert.Equal("fort/no-switch", game.Refused(new Undo(Grain)));
        Assert.Equal("fort/no-switch", game.Refused(new Switch(Grain, IsOn: false)));
        Assert.Equal(Much(4), game.Now.PrestigeHeldBy(Farm));
    }

    [Fact]
    public void SuppliesRaiseEveryToggleOfTheBuilding()
    {
        TestGame game = Rich().With(Farm, 4);
        game.Must(new BuyUpgrade(Manure));
        Assert.Equal("fort/no-such-step", game.Refused(new SetStep(Manure, 3)));
        Assert.Equal(Refusal.Because("fort/needs-first", ("buildings", Line.Of("fort/fine-supplies"))), game.Now.Refuse(new BuyUpgrade(Lavish)));
        game.Must(new BuyUpgrade(Fine));
        Assert.Equal(3, Step(Manure));
        game.Must(new SetStep(Manure, 2));
        game.Must(new BuyUpgrade(WeedKiller)); // of tier 3: it begins there
        Assert.Equal((2, 3), (Step(Manure), Step(WeedKiller)));
        Assert.Equal("fort/no-such-step", game.Refused(new SetStep(WeedKiller, 2)));
        game.Must(new BuyUpgrade(Lavish));
        Assert.Equal((4, 4), (Step(Manure), Step(WeedKiller)));
        game.Must(new BuyUpgrade(new("farm/growth-serum")));
        Assert.Equal(4, Step(new("farm/growth-serum")));

        int Step(Key<UpgradeKind> toggle) => game.Now.Upgrade(toggle)!.Toggle!.Step;
    }

    [Fact]
    public void AToggleBoughtLateBeginsAtTheBestSupplies()
    {
        TestGame game = Rich().With(Farm, 3);
        game.Must(new BuyUpgrade(Fine));
        game.Must(new BuyUpgrade(Manure));
        Assert.Equal(3, game.Now.Upgrade(Manure)!.Toggle!.Step);
    }

    [Fact]
    public void UpgradesAreCountedByWhatTheyAreFor()
    {
        TestGame game = Rich().With(Farm, 3);
        Assert.False(Holds(Toggles));
        game.Must(new BuyUpgrade(Manure));
        Assert.True(Holds(Toggles));
        Assert.True(Holds(Toggles with { For = [Farm] }));
        Assert.False(Holds(Toggles with { For = [Tavern] }));
        Assert.False(Holds(Toggles with { AtLeast = 2 }));
        Assert.False(Holds(new SomeUpgrades([UpgradeGroup.Supplies])));
        game.Must(new BuyUpgrade(Fine));
        Assert.True(Holds(new SomeUpgrades([UpgradeGroup.WorkToggle, UpgradeGroup.Supplies]) { AtLeast = 2, InOneBuilding = true }));

        bool Holds(SomeUpgrades asked) => game.Now.Holds([asked], Cast.Nobody);
    }

    [Fact]
    public void AnUpgradeNeedsItsTier()
    {
        TestGame game = Rich().With(Farm, 1);
        Assert.Equal(Refusal.Because("fort/needs-tier", ("tier", Amount.Of(2))), game.Now.Refuse(new BuyUpgrade(Manure)));
        Assert.Equal("fort/not-built", game.Refused(new BuyUpgrade(new("tavern/seat-barkeep"))));
        Assert.Equal("fort/room-needs-place", game.Refused(new BuyUpgrade(new("dormitory/room"))));
    }

    [Fact]
    public void AWorkshopHasUpToFiveSeats()
    {
        TestGame game = Rich().With(Farm, 1);
        Job farmer = game.Now.Def(Farm).Jobs[0];
        Assert.Equal(1, game.Now.Seats(Farm, farmer));
        Assert.False(game.Now.Holds([new RoomForWorkers(2)], Cast.Nobody));
        for (int seat = 2; seat <= 4; seat++) game.Must(new BuyUpgrade(Farmer));
        Assert.True(game.Now.Holds([new RoomForWorkers(4)], Cast.Nobody));
        Assert.Equal("fort/needs-tier", game.Refused(new BuyUpgrade(Farmer)));
        game.Must(new RaiseTier(Farm));
        game.PaysExactly(new BuyUpgrade(Farmer), ("gold", 52), ("planks", 13.68));
        Assert.Equal((5, "fort/all-bought"), (game.Now.Seats(Farm, farmer), game.Refused(new BuyUpgrade(Farmer))));
        Assert.True(game.Now.Holds([new UpgradeIsBought(Farmer) { Copies = 4 }], Cast.Nobody));
        Assert.False(game.Now.Holds([new UpgradeIsBought(Farmer) { Copies = 5 }], Cast.Nobody));
    }

    [Fact]
    public void WhereANeedIsMetTheWorkersPlaceIsBought()
    {
        TestGame game = Rich().With(Tavern, 1);
        Job barkeep = game.Now.Def(Tavern).Jobs[0];
        Assert.Equal((0, "fort/needs-tier"), (game.Now.Seats(Tavern, barkeep), game.Refused(new BuyUpgrade(new("tavern/seat-barkeep")))));
        game.Must(new RaiseTier(Tavern));
        game.Must(new BuyUpgrade(new("tavern/seat-barkeep")));
        Assert.Equal((1, "fort/all-bought"), (game.Now.Seats(Tavern, barkeep), game.Refused(new BuyUpgrade(new("tavern/seat-barkeep")))));
    }

    [Fact]
    public void TheHousesOfControlHaveNoLastSeat()
    {
        TestGame game = Rich().With(new("watchtower"), 4);
        for (int seat = 0; seat < 20; seat++) game.Must(new BuyUpgrade(new("watchtower/seat-overseer")));
        Assert.Equal(21, game.Now.Seats(new("watchtower"), game.Now.Def(new Key<BuildingKind>("watchtower")).Jobs[0]));
    }

    [Fact]
    public void AnUpgradeCanRaiseANumberForEachOfItsCopies()
    {
        TestGame game = Rich().With(Warehouse, 4);
        game.Must(new BuyUpgrade(Vaults));
        game.Must(new BuyUpgrade(Vaults));
        Assert.Equal(Share.Percent(150), game.Now.Raise(StockModule.Keeping, Share.All).Total); // 30 of the tiers, 20 of the vaults
    }

    /// <summary>How well a building works is Work's to say; here only what the fort gives for it.</summary>
    [Fact]
    public void AGoldLevelRaisesWhatATierRaises()
    {
        TestGame game = Rich().With(Smithy, 4);
        Stat<Key<BuildingKind>, Share> effectiveness = new("Effectiveness", (_, building) => [new InBuilding(building)]);
        Assert.Equal(Share.Percent(130), Now());
        game.Must(new RaiseGoldLevel(Smithy));
        game.Must(new RaiseGoldLevel(Smithy));
        Assert.Equal(Share.Percent(150), Now());

        Share Now() => game.Now.Raise(effectiveness, Smithy, Share.All).Total;
    }

    [Fact]
    public void ABoughtUpgradeBringsItsAbility()
    {
        TestGame game = Rich().With(Warehouse, 2);
        Assert.Empty(game.Now.Able<Relics.CombinesRelics>());
        game.Must(new BuyUpgrade(new("warehouse/relic-combining-bench")));
        Assert.Equal(Warehouse, Assert.Single(game.Now.Able<Relics.CombinesRelics>()).Building.Kind);
    }

    [Theory]
    [InlineData(1, 300, 0)]
    [InlineData(2, 600, 0)]
    [InlineData(3, 900, 0)]
    [InlineData(4, 1_200, 0)]
    [InlineData(5, 2_000, 20)]
    [InlineData(6, 4_000, 40)]
    [InlineData(7, 8_000, 60)]
    [InlineData(30, 67_108_864_000, 520)]
    public void GoldLevelsHaveTheDesignersPrices(int level, long gold, int prestige)
    {
        GoldLevelNumbers numbers = Bare().Now.The<FortNumbers>().GoldLevels;
        Assert.Equal((Amount.Of(gold), prestige), (numbers.CostOf(level, holdsPrestige: true).Pays[0].HowMuch, (int)(numbers.CostOf(level, holdsPrestige: true).Holds.Sum(price => price.HowMuch.Hundredths) / 100)));
        Assert.Empty(numbers.CostOf(level, holdsPrestige: false).Holds);
    }

    [Fact]
    public void ThereAreThirtyGoldLevels()
    {
        TestGame game = Rich().With(Smithy, 4).With(new("mine"), 3);
        for (int level = 1; level <= 5; level++) Assert.Equal([new GoldLevelRaised(Smithy, level)], game.Must(new RaiseGoldLevel(Smithy)));
        game.Hold(("prestige", 0));
        Assert.Equal("stock/short-of", game.Refused(new RaiseGoldLevel(Smithy)));
        Assert.Equal(Much(20), game.Now.PrestigeHeldBy(Smithy));
        game.Hold(("prestige", 100_000), ("gold", 1_000_000_000_000));
        for (int level = 6; level <= 30; level++) game.Must(new RaiseGoldLevel(Smithy));
        Assert.Equal("fort/all-bought", game.Refused(new RaiseGoldLevel(Smithy)));
        Assert.Equal("fort/needs-tier", game.Refused(new RaiseGoldLevel(new("mine"))));
        Assert.Equal("fort/no-gold-levels", game.Refused(new RaiseGoldLevel(Gate)));
        Assert.Equal("fort/not-built", game.Refused(new RaiseGoldLevel(Farm)));
    }

    [Fact]
    public void WhereNothingIsMadeAGoldLevelHoldsNothing()
    {
        TestGame game = Rich().With(Tavern, 4);
        for (int level = 1; level <= 5; level++) game.Must(new RaiseGoldLevel(Tavern));
        game.PaysExactly(new RaiseGoldLevel(Tavern), ("gold", 4_000));
        Assert.Equal(Amount.Zero, game.Now.PrestigeHeldBy(Tavern));
    }

    [Fact]
    public void AllThatCanBeBoughtHasANameAndAPrice()
    {
        TestGame game = Rich();
        foreach (BuildingKind kind in game.Now.Defs<BuildingKind>())
            foreach (Choice choice in game.Now.Choices(kind.Key))
            {
                if (choice.Command is not BuyUpgrade buy) continue;
                Assert.NotEmpty(choice.Cost.Pays);
                _ = game.Now.UpgradeName(buy.Upgrade);
            }
    }
}
