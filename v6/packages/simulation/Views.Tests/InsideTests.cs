using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>A building from inside: its frame, its upgrades by tier, its tiles.</summary>
public sealed class InsideTests
{
    [Fact]
    public void APressedUpgradeSaysWhatItDoesWhateverItIs()
    {
        TestGame game = FullFort.New();
        Reading now = game.Now;
        (Key<BuildingKind> Building, int Tier, UpgradeView Upgrade)[] all = [.. now.Buildings().SelectMany(one => now.UpgradesView(one.Kind).Tiers.SelectMany(tier => tier.Upgrades.Select(upgrade => (one.Kind, tier.Tier, upgrade))))];
        Assert.All(all, one => Assert.NotEmpty(now.UpgradeSheet(one.Building, one.Upgrade, one.Tier).Does.Key));
        UpgradeView chains = Of(now.UpgradesView(Smithy), "smithy/chains");
        Assert.Equal(["iron"], now.UpgradeSheet(Smithy, chains, 2).From[0].Select(good => good.Key.Name));
        // What needs no upgrade stands in the first row, bought.
        Assert.Contains(now.UpgradesView(Smithy).Tiers[0].Upgrades, one => one is { Kind: null, Good.Key.Name: "iron", State: UpgradeState.Bought });
    }

    [Fact]
    public void FromBuildingToBuildingOneComesRoundToTheFirst()
    {
        TestGame game = New(Kitchen);
        List<Key<BuildingKind>> seen = [Kitchen];
        while (Inside(game, seen[^1]).Next is var next && next != Kitchen) seen.Add(next);
        Assert.Equal(game.Now.Buildings().Select(building => building.Kind).Order(), seen.Order());
        foreach (Key<BuildingKind> building in seen) Assert.Equal(building, Inside(game, Inside(game, building).Next).Before);
    }

    [Fact]
    public void ATiersUpgradesAreBoughtOrWaitForIt()
    {
        TestGame game = Rich(Smithy);
        UpgradesView before = game.Now.UpgradesView(Smithy);
        Assert.Equal([1, 2, 3, 4], before.Tiers.Select(tier => tier.Tier));
        Assert.Equal([2], before.Tiers.Where(tier => tier.Raise is not null).Select(tier => tier.Tier));
        Assert.All(before.Tiers.Skip(1).SelectMany(tier => tier.Upgrades), upgrade => Assert.Equal(UpgradeState.Later, upgrade.State));
        int can = before.CanBuy;
        game.Must(before.Tiers[1].Raise!.Does!);
        UpgradesView after = game.Now.UpgradesView(Smithy);
        Assert.True(after.Tiers[1].IsReached);
        Assert.NotNull(after.Tiers[2].Raise);
        Assert.True(after.CanBuy > can);
        UpgradeView chains = Of(after, "smithy/chains");
        game.Must(chains.Does!);
        Assert.Equal((UpgradeState.Bought, 0), (Of(game.Now.UpgradesView(Smithy), "smithy/chains").State, Of(game.Now.UpgradesView(Smithy), "smithy/chains").Price.Count));
    }

    [Fact]
    public void PlacesAreSharedOutAmongTheTiersTheyComeWith()
    {
        TestGame game = Rich(Smithy);
        Key<UpgradeKind> place = new("smithy/seat-smith");
        Assert.Equal([(0, 3), (0, 1)], Seats());
        game.Must(new BuyUpgrade(place));
        game.Must(new BuyUpgrade(place));
        Assert.Equal([(2, 3), (0, 1)], Seats());
        game.Must(Assert.Single(Inside(game, Smithy).ForSale).Does!);
        Assert.Empty(Inside(game, Smithy).ForSale); // the last one comes with the next tier
        game.Must(new RaiseTier(Smithy));
        Assert.Equal([(3, 3), (0, 1)], Seats());
        Assert.Single(Inside(game, Smithy).ForSale);

        IEnumerable<(int, int?)> Seats() => game.Now.UpgradesView(Smithy).Tiers.SelectMany(tier => tier.Upgrades).Where(upgrade => upgrade.Kind == place).Select(upgrade => (upgrade.Has, upgrade.Of));
    }

    [Fact]
    public void WhatCantBePaidIsShortAndSaysWhat()
    {
        TestGame game = New(Smithy);
        game.Hold(("gold", 0));
        UpgradeView raise = game.Now.UpgradesView(Smithy).Tiers[1].Raise!;
        Assert.Equal((UpgradeState.Short, null), (raise.State, raise.Does));
        Assert.NotNull(raise.WhyNot);
        Assert.Contains(raise.Price, price => price.IsShort && price.Has == Amount.Zero);
    }

    [Fact]
    public void AnUndoneToggleIsForSaleForItsPrestigeOnly()
    {
        TestGame game = With(Farm, 4);
        Plenty(game);
        Key<UpgradeKind> toggle = game.Now.Defs<UpgradeKind>().First(kind => kind.Building == Farm && kind.Group == UpgradeGroup.WorkToggle && kind.Costs[0].Holds.Count > 0).Key;
        if (game.Now.Upgrade(toggle) is null) game.Must(new BuyUpgrade(toggle));
        UpgradeView bought = Of(game.Now.UpgradesView(Farm), toggle.Name);
        Assert.Equal(UpgradeState.Bought, bought.State);
        game.Must(bought.Undo!);
        UpgradeView undone = Of(game.Now.UpgradesView(Farm), toggle.Name);
        Assert.Equal((UpgradeState.CanBuy, null), (undone.State, undone.Undo));
        Assert.Equal(Holdings.Prestige, Assert.Single(undone.Price).What);
    }

    [Fact]
    public void GoldLevelsCountUp()
    {
        TestGame game = With(Farm, 4);
        Plenty(game);
        UpgradeView level = game.Now.UpgradesView(Farm).GoldLevel!;
        game.Must(level.Does!);
        Assert.Equal(level.Has + 1, game.Now.UpgradesView(Farm).GoldLevel!.Has);
        Assert.Null(game.Now.UpgradesView(new("war-room")).GoldLevel);
    }

    [Fact]
    public void ATilesPaintIsTheBrushItSaysAndCanBeTakenOff()
    {
        TestGame game = New(Farm);
        Worker(game);
        TilesView tiles = Tiles(game);
        Assert.Equal(TileState.Worked, tiles.Tiles[0].State);
        Assert.Equal(game.Now.PlanOf(Farm)!.Tiles[0].Makes, tiles.Tiles[0].Makes);
        game.Must(tiles.Grid.Paint(0, null));
        Assert.Equal((TileState.Empty, null), (Tiles(game).Tiles[0].State, Tiles(game).Tiles[0].Brush));
        int last = tiles.Brushes.Count - 1;
        game.Must(tiles.Grid.Paint(0, last));
        Assert.Equal(last, Tiles(game).Tiles[0].Brush);
    }

    [Fact]
    public void AFullTileGivesWhatItsBrushPromises()
    {
        TestGame game = New(Farm);
        Worker(game);
        TilesView tiles = Tiles(game);
        TileView full = tiles.Tiles.First(tile => tile.Filled == Share.All);
        Assert.Equal(full.Makes, tiles.Brushes[full.Brush!.Value].AFullTile);
    }

    [Fact]
    public void ATileWithoutItsGoodsSaysWhichAndOneWithoutPeopleRests()
    {
        TestGame game = New(Smithy);
        game.Hold(("ore", 100), ("wood", 100), ("coal", 100));
        Assert.Equal(TileState.Rests, Tiles(game, Smithy).Tiles[0].State);
        game.Hold(("wood", 0));
        TileView tile = Tiles(game, Smithy).Tiles[0];
        Assert.Equal((TileState.Short, true), (tile.State, tile.IsStopped));
        Assert.Equal(["wood"], tile.Missing.Select(good => good.Key.Name));
        Assert.Equal(["coal", "ore", "wood"], Tiles(game, Smithy).Uses.Select(good => good.Good.Name).Order());
    }

    [Fact]
    public void OneMoreTileIsBoughtAndAutoWaitsForItsPrice()
    {
        TestGame game = Rich(Farm);
        TilesView tiles = Tiles(game);
        game.Must(tiles.Grid.Buys!);
        Assert.Equal(tiles.Tiles.Count + 1, Tiles(game).Tiles.Count);
        Assert.Equal((0, null, UpgradeState.Later), (tiles.Auto.Level, tiles.Auto.Does, tiles.Auto.Buy!.State));
        game.Must(new RaiseTier(Farm));
        game.Must(Tiles(game).Auto.Buy!.Does!);
        Assert.Equal((1, true), (Tiles(game).Auto.Level, Tiles(game).Auto.IsOn));
        game.Must(Tiles(game).May(0, false));
        Assert.False(Tiles(game).Brushes[0].Auto.May);
    }

    /// <summary>One is bought after the other: pressing the second must not sell the first.</summary>
    [Fact]
    public void AutoWithLimitsWaitsForAuto()
    {
        TestGame game = Rich(Farm);
        for (int tier = 2; tier <= 4; tier++) game.Must(new RaiseTier(Farm));
        Assert.Equal([UpgradeState.CanBuy, UpgradeState.Waits], Autos().Select(one => one.State));
        Assert.Equal((null, true), (Autos()[1].Does, Autos()[1].WhyNot is not null));
        Assert.NotEqual(Autos()[0].Price, Autos()[1].Price);
        game.Must(Autos()[0].Does!);
        Assert.Equal([UpgradeState.Bought, UpgradeState.CanBuy], Autos().Select(one => one.State));
        game.Refused(Tiles(game).Until(0, Amount.Of(30)));
        game.Must(Autos()[1].Does!);
        game.Must(Tiles(game).Until(0, Amount.Of(30)));
        Assert.Equal(Amount.Of(30), Tiles(game).Brushes[0].Auto.Until);

        UpgradeView[] Autos() => [.. game.Now.UpgradesView(Farm).Tiers.SelectMany(tier => tier.Upgrades).Where(one => one.Sort == UpgradeSort.Auto)];
    }

    [Fact]
    public void EveryBuildingOfTheFullFortHasItsPage()
    {
        TestGame game = FullFort.New();
        FortPageView page = game.Now.FortPageView(coming: null);
        foreach (Building building in game.Now.Buildings())
        {
            InsideView inside = game.Now.InsideView(building.Kind, page, coming: null);
            Assert.Equal(game.Now.Def(building.Kind).HasTiles && building.Kind.Name != "embassy", inside.Tiles is not null);
            Assert.NotEmpty(inside.Upgrades.Tiers);
        }
    }

    [Fact]
    public void WhereLessonsAreHeldItShowsItsPlacesAndHowMuchFasterTheyGo()
    {
        Key<BuildingKind> hall = new("training-ground");
        TestGame game = Rich(hall);
        Assert.Null(Inside(Rich(Smithy), Smithy).Lessons);
        LessonsView bare = Inside(game, hall).Lessons!;
        Assert.Equal((Share.None, 2), (bare.Faster, bare.Places.Count(place => place is null)));
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        game.Must(new Teach(bob, new("melee"), ann, 8));
        game.Must(new RaiseTier(hall));
        game.Must(new RaiseTier(hall));
        game.Must(new BuyUpgrade(new("training-ground/sparring-ring")));
        LessonsView now = Inside(game, hall).Lessons!;
        Assert.Equal([bob, null], now.Places.Select(place => place?.Pupil.Unit));
        Assert.True(now.Faster > bare.Faster);
    }

    private static TestGame Rich(Key<BuildingKind> building)
    {
        TestGame game = New(building);
        Plenty(game);
        return game;
    }

    private static void Plenty(TestGame game) => game.Hold([("gold", 1_000_000), ("prestige", 10_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 10_000d))]);
    private static void Worker(TestGame game) => game.Must(new GiveJob(game.Joins(Standing.Merc, "nature"), Farmer));
    private static InsideView Inside(TestGame game, Key<BuildingKind> building) => game.Now.InsideView(building, game.Now.FortPageView(coming: null), coming: null);
    private static TilesView Tiles(TestGame game, Key<BuildingKind>? building = null) => Inside(game, building ?? Farm).Tiles!;
    private static UpgradeView Of(UpgradesView view, string upgrade) => view.All().First(one => one.Kind?.Name == upgrade);
}
