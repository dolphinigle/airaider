using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Work;

namespace Misfits.Trade;

/// <summary>What was told is that a client got goods.</summary>
public sealed record DeliveredGoods : Condition
{
    protected override string IsAbout => nameof(SideQuestDone);
    /// <summary>Of this tier or a higher one.</summary>
    public int Tier { get; init; } = 1;
    /// <summary>A building that makes them.</summary>
    public Key<BuildingKind>? MadeIn { get; init; }
}

/// <summary>Gold for goods at the Market; and for gold: goods, a merc's week, a relic or a captive.</summary>
public sealed class TradeModule : Module
{
    /// <summary>After the week's work and the training of captives: who obeys since this week goes at once.</summary>
    public static readonly Step SalesDone = new("what was sold goes", Paying.Sell);
    /// <summary>With what everybody learned this week.</summary>
    public static readonly Step LoansPaid = new("loans are paid", Paying.PayLoans);
    /// <summary>While the old week is still the week.</summary>
    public static readonly Step SideQuestsLapse = new("side quests lapse", Paying.Lapse);
    /// <summary>In the new week, once the board of quests is dealt.</summary>
    public static readonly Step SideQuestsCome = new("side quests come", change =>
    {
        Stall.SayWhenShut(change);
        Dealing.FillPlaces(change);
    }, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Says<SellsGoods>();
        to.Says<SellsInWinter>();
        to.Says<BringsSideQuests>();
        to.Says<MoreSideQuests>();
        to.Says<TemptsCaptiveBuyers>();
        to.Says<SellsCaptives>();
        to.Language<Asked>();
        to.Says<AsksGoods>();
        to.Says<AsksLoan>();
        to.Says<AsksCaptive>();
        to.Says<AsksRelic>();
        to.Numbers<TradeNumbers>("trade/numbers");
        ContentRules.Add(to);
        to.Part(TradeState.SideQuests.Table);
        to.Part(TradeState.ForSale.Part);
        to.Condition<DeliveredGoods>((reading, asked, cast) => cast.Told is SideQuestDone { SideQuest.Asks: AsksGoods asks } && Delivered(reading, asks.Good, asked));
        to.Fact<GoodsBought>();
        to.Fact<MarketShutsSoon>();
        to.Fact<MarketOpens>();
        to.Fact<SideQuestCame>();
        to.Fact<SideQuestLapsed>();
        to.Fact<SideQuestTurnedDown>();
        to.Fact<SideQuestDone>();
        to.Fact<CaptiveSold>();
        Stall.Add(to);
        Dealing.Add(to);
        Promising.Add(to);
    }

    private static bool Delivered(Reading reading, Key<Good> good, DeliveredGoods asked) =>
        reading.Def(good).Tier >= asked.Tier && (asked.MadeIn is not { } building || reading.Defs<Recipe>().Any(recipe => recipe.Building == building && recipe.Makes == Holdings.Of(good)));
}
