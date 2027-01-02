using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Work;

namespace Misfits.Player;

/// <summary>Says what is made, and buys what the fort lacks.</summary>
internal sealed class Foreman(Hands hands, Purse purse)
{
    private Reading Now => hands.Now;

    public void Paints()
    {
        foreach (Building building in Now.Buildings().Where(building => Now.Def(building.Kind).HasTiles))
        {
            if (Now.PaintingOf(building.Kind).IsAuto || hands.Do(new SetAuto(building.Kind, IsAuto: true))) continue;
            Recipe[] scarcest = [.. Now.Unlocked(building.Kind).Where(recipe => recipe.From.All(good => Now.Held(Holdings.Of(good)) > Amount.Zero))
                .OrderBy(recipe => LeftAfterAWeek(recipe.Makes)).DistinctBy(recipe => recipe.Makes)];
            if (scarcest.Length == 0) continue;
            for (int tile = 0; tile < Now.Tiles(building.Kind); tile++) PaintOne(building.Kind, tile, scarcest[tile % scarcest.Length].Key);
        }
        BuyWhatIsShort();
    }

    private void PaintOne(Key<BuildingKind> building, int tile, Key<Recipe> recipe)
    {
        if (Now.PaintingOf(building).Tiles.GetValueOrDefault(tile) != recipe) hands.Do(new Paint(building, tile, recipe));
    }

    private void BuyWhatIsShort()
    {
        Seq<Price> short_ = (
            from good in Now.Defs<Good>()
            let what = Holdings.Of(good.Key)
            let missing = Amount.Zero - LeftAfterAWeek(what)
            where missing > Amount.Zero && Now.WhyNotSold(good.Key) is null
            orderby good.Tier
            select new Price(what, Amount.Of(missing.Whole + 1))).ToSeq();
        if (short_.Count == 0) return;
        if (Now.StallShutsIn() is not null)
        {
            Seq<Price> stores = Now.AsFarAsTheGoldGoes([], Now.LacksWhileShut(short_.Select(one => new WinterUse(Now.GoodOf(one.What)!.Key, one.HowMuch, UntilThen: Amount.Zero))));
            if (stores.Count > 0) hands.Do(new BuyGoods(stores));
        }
        else foreach (Price one in short_) purse.Buy(new BuyGoods([one]));
    }

    /// <summary>After a week that needs what the last one did.</summary>
    private Amount LeftAfterAWeek(Holding what) => Now.Free(what) - Now.LastWeek(what).Wanted;
}
