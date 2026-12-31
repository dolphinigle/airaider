using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Fort;

/// <summary>How many tiles a building has to paint its work on, and whether it can do that by itself.</summary>
public static class Tiling
{
    public static int Tiles(this Reading reading, Key<BuildingKind> building) =>
        reading.Standing(building) is { } standing && reading.Def(building).HasTiles ? reading.The<FortNumbers>().Tiles.FromStart + standing.TilesBought : 0;

    internal static void Add(Registry to)
    {
        to.Command<BuyTiles>(WhyNotTiles, (change, buy) =>
        {
            foreach (TilesFor wanted in buy.These) BuyFor(change, wanted);
        }, cost: (reading, buy) => new() { Pays = Total(reading, buy) is var gold && gold > Amount.Zero ? [new(Holdings.Gold, gold)] : [] });
        to.Sells<BuyAuto>(WhyNotAuto, (reading, buy) => NextAuto(reading, buy.Building) is { } next ? InGold(next.Gold) : Cost.Nothing, (reading, buy) => Line.Of("fort/bought", ("what", Line.Of("fort/auto"))), (change, buy, _) =>
        {
            Building building = change.Now.Standing(buy.Building)!;
            change.Put(FortState.Buildings, buy.Building, building with { AutoLevel = building.AutoLevel + 1 });
            change.Tell(new AutoBought(buy.Building, building.AutoLevel + 1));
        });
        to.Offer<Key<BuildingKind>>((reading, building) => reading.Def(building).HasTiles ? [new BuyTiles([new(building, 1)]), new BuyAuto(building)] : []);
    }

    private static Refusal? WhyNotTiles(Reading reading, BuyTiles buy)
    {
        foreach (TilesFor wanted in buy.These)
            if (reading.Standing(wanted.Building) is null || !reading.Def(wanted.Building).HasTiles) return Refusal.Because("fort/no-tiles");
        TilesFor[] real = [.. buy.These.Where(wanted => wanted.HowMany > 0)];
        if (real.Length == 0) return Refusal.Because("fort/no-tiles");
        Amount cheapest = real.Min(wanted => PriceOf(reading, reading.Standing(wanted.Building)!.TilesBought));
        return reading.CantPay(InGold(cheapest));
    }

    private static void BuyFor(Change change, TilesFor wanted)
    {
        Building building = change.Now.Standing(wanted.Building)!;
        (int bought, Amount paid, Amount free) = (0, Amount.Zero, change.Now.Free(Holdings.Gold));
        while (bought < wanted.HowMany && PriceOf(change.Now, building.TilesBought + bought) is var next && paid + next <= free) (bought, paid) = (bought + 1, paid + next);
        if (bought == 0) return;
        change.Pay(InGold(paid), Line.Of("fort/tiles-bought", ("building", change.Now.BuildingName(wanted.Building))));
        change.Put(FortState.Buildings, wanted.Building, building with { TilesBought = building.TilesBought + bought });
        change.Tell(new TilesBought(wanted.Building, bought));
    }

    private static Amount Total(Reading reading, BuyTiles buy) => (
        from wanted in buy.These
        where reading.Standing(wanted.Building) is not null
        from number in Enumerable.Range(0, Math.Max(0, wanted.HowMany))
        select PriceOf(reading, reading.Standing(wanted.Building)!.TilesBought + number)).Aggregate(Amount.Zero, (sum, price) => sum + price);

    private static Amount PriceOf(Reading reading, int boughtBefore) => reading.The<FortNumbers>().Tiles is var tiles ? tiles.First + tiles.More * boughtBefore : default;

    private static Refusal? WhyNotAuto(Reading reading, BuyAuto buy)
    {
        if (reading.Standing(buy.Building) is not { } building) return Refusal.Because("fort/not-built");
        if (!reading.Def(buy.Building).HasTiles) return Refusal.Because("fort/no-tiles");
        if (NextAuto(reading, buy.Building) is not { } next) return Refusal.Because("fort/all-bought");
        return building.Tier < next.Tier ? Refusal.Because("fort/needs-tier", ("tier", Amount.Of(next.Tier))) : null;
    }

    private static AutoNumbers? NextAuto(Reading reading, Key<BuildingKind> building) =>
        reading.Standing(building) is { } standing && reading.Def(building).HasTiles && standing.AutoLevel < reading.The<FortNumbers>().Auto.Count ? reading.The<FortNumbers>().Auto[standing.AutoLevel] : null;

    private static Cost InGold(Amount gold) => new() { Pays = [new(Holdings.Gold, gold)] };
}
