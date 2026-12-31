using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Fort.Tests.FortGame;

namespace Misfits.Fort.Tests;

public sealed class TilingTests
{
    [Fact]
    public void EachTileCostsAGoldMore()
    {
        TestGame game = Started().With(Farm, 1);
        Assert.Equal((2, 0), (game.Now.Tiles(Farm), game.Now.Tiles(Dormitory)));
        foreach (int gold in new[] { 10, 11, 12 }) Assert.Equal([new TilesBought(Farm, 1)], game.PaysExactly(new BuyTiles([new(Farm, 1)]), ("gold", gold)).OfType<TilesBought>());
        Assert.Equal(5, game.Now.Tiles(Farm));
    }

    [Fact]
    public void AListIsBoughtAsFarAsTheGoldGoes()
    {
        TestGame game = Started(("gold", 35)).With(Farm, 1);
        game.Do(change => change.Place(Kitchen, tier: 1, At(4, 0)));
        BuyTiles both = new([new(Farm, 2), new(Kitchen, 2)]);
        Assert.Equal([new TilesBought(Farm, 2), new TilesBought(Kitchen, 1)], game.Must(both).OfType<TilesBought>());
        Assert.Equal((Much(4), 4, 3), (game.Held("gold"), game.Now.Tiles(Farm), game.Now.Tiles(Kitchen)));
        Assert.Equal("stock/short-of", game.Refused(both));
        game.Hold(("gold", 11));
        Assert.Equal([new TilesBought(Kitchen, 1)], game.Must(both).OfType<TilesBought>()); // the next one of the farm costs 12
    }

    [Fact]
    public void OnlyWhatIsMadeIsPainted()
    {
        TestGame game = Rich().With(Tavern, 4);
        foreach (Key<BuildingKind> building in new[] { Tavern, Farm }) Assert.Equal("fort/no-tiles", game.Refused(new BuyTiles([new(building, 1)])));
        Assert.Equal("fort/no-tiles", game.Refused(new BuyTiles([])));
        Assert.Equal("fort/no-tiles", game.Refused(new BuyAuto(Tavern)));
    }

    [Fact]
    public void ABuildingLearnsToChooseInTwoSteps()
    {
        TestGame game = Started().With(Farm, 1);
        Assert.Equal("fort/needs-tier", game.Refused(new BuyAuto(Farm)));
        game = Started().With(Farm, 2);
        Assert.Equal([new AutoBought(Farm, 1)], game.PaysExactly(new BuyAuto(Farm), ("gold", 100)));
        Assert.Equal(Refusal.Because("fort/needs-tier", ("tier", Amount.Of(4))), game.Now.Refuse(new BuyAuto(Farm)));
        game = Rich().With(Farm, 4);
        game.Must(new BuyAuto(Farm));
        game.PaysExactly(new BuyAuto(Farm), ("gold", 1_000));
        Assert.Equal((2, "fort/all-bought"), (game.Now.Standing(Farm)!.AutoLevel, game.Refused(new BuyAuto(Farm))));
    }

    [Fact]
    public void TheButtonShowsThePrice()
    {
        TestGame game = Started(("gold", 10)).With(Farm, 1);
        game.Must(new BuyTiles([new(Farm, 1)]));
        Choice next = game.Now.Choices(Farm).Single(choice => choice.Command is BuyTiles);
        Assert.Equal((Much(11), "stock/short-of"), (next.Cost.Pays[0].HowMuch, next.Refused!.Why.Key));
    }
}
