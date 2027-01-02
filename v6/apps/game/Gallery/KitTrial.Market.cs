using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Fort.Page.Stall;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>Goods are bought.</summary>
internal sealed partial class KitTrial
{
    /// <summary>A good is picked and bought; then from the Market into its building and back.</summary>
    private async Task Market()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("full", of: "full"));
        game.Go(Goes.Market);
        await Settle(60);
        MarketPage page = Top<MarketPage>()!;
        page.Open(isAll: true);
        await Settle();
        WareCard card = In<MarketPage, WareCard>()[0];
        Amount held = Held(card.Good), gold = Gold();
        await Click(Middle(card));
        await Settle();
        int picked = page.Basket.Of(card.Good);
        Must(picked > 0 && page.Basket.Goods.Count == 1 && Gold() == gold, "a press puts a good in the basket, and nothing is bought yet", picked);
        await Click(Middle(In<PickedRow, SignButton>()[2]));
        await Settle();
        Must(page.Basket.Of(card.Good) == picked + 1, "plus takes one more", page.Basket.Of(card.Good));
        await Look("basket");
        await Click(Middle(In<BasketSide, DeedButton>()[^1]));
        await Settle(20);
        Must(Held(card.Good) == held + Amount.Of(picked + 1) && Gold() < gold && page.Basket.Goods.Count == 0, "Buy brings it and empties the basket", Held(card.Good));

        await Click(Middle(In<MarketPage, BasketSide.BuildingButton>()[0]));
        await Settle(60);
        Must(Top<InsidePage>() is not null, "the button beside the goods leads into the building");
        await Look("building");
        await Click(Middle(In<InsidePage, Tab>()[0]));
        await Settle(20);
        Must(Top<InsidePage>() is null && Top<MarketPage>() == page, "and Buy goods leads back to the same page");
        open.CloseAll();
        game.Leave();
        ground.QueueFree();
        await Settle();

        Amount Held(Key<Good> good) => game.Reading!.Held(Holdings.Of(good));
        Amount Gold() => game.Reading!.Held(Holdings.Gold);
    }
}
