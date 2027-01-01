using Misfits.Core;
using Misfits.Items;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>How rare it is to find such a thing, where nobody has thrown for it.</summary>
public static class Rarities
{
    public static Key<Rarity> RarityOf(this Reading reading, FindKind kind, Star star) => reading.Defs<LootRow>().Select(row => row.Holds switch
    {
        HoldsRelic relic when kind == FindKind.Relic => WithStars(relic.Found, star),
        HoldsChest chest when kind == FindKind.Chest => WithStars(chest.Found, star),
        HoldsUnit unit when kind == (unit.As == Standing.Merc ? FindKind.Recruit : FindKind.Captive) => unit.Rarities[star.Place],
        _ => (Key<Rarity>?)null,
    }).OfType<Key<Rarity>>().First();

    public static Key<Rarity> RarityOf(this Reading reading, Good good) => reading.Defs<LootRow>().Select(row => row.Holds).OfType<HoldsGoods>().First().Tiers is var tiers ? tiers[Math.Min(good.Tier, tiers.Count) - 1] : default;

    private static Key<Rarity>? WithStars(Seq<FoundAs> found, Star star) => found.FirstOrDefault(one => one.Stars.Contains(star))?.Rarity;
}
