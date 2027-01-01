using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Relics;
using Misfits.Stock;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Trade;

/// <summary>What side quests pay, and the end of the week, when they do.</summary>
public static class Paying
{
    private static readonly Line ForSideQuest = Line.Of("trade/side-quest");

    /// <summary>In gold, beside its loot: a merc who can do more than is asked is paid for that, too; a captive their price.</summary>
    public static Amount GoldFor(this Reading reading, SideQuest quest, Id<Unit> unit) => quest.Gold + quest.Asks switch
    {
        AsksLoan asks => Rounding.ToWhole(reading.The<StockNumbers>().GoldForWork * asks.Effective * reading.WorkAt(Amount.Of(Math.Max(asks.Level, Promising.OwnLevel(reading, unit, asks.Skill)))).AsShare()),
        AsksCaptive asks => Rounding.ToWhole(reading.PriceOf(unit) * asks.Pays),
        _ => Amount.Zero,
    };

    public static Amount GoldFor(this Reading reading, SideQuest quest, Relic relic) => quest.Gold + reading.PriceOf(relic);

    /// <summary>A week of work at the level that is asked. None, where nobody works.</summary>
    public static Amount XpOf(this Reading reading, SideQuest quest) => quest.Asks is AsksLoan asks ? reading.XpOfAWeek(asks.Level) : Amount.Zero;

    /// <summary>Goods, relics and captives go. Who obeys since this week goes as well.</summary>
    internal static void Sell(Change change)
    {
        FindBuyers(change);
        foreach (SideQuest quest in change.Now.SideQuests().Where(quest => quest.Asks is not AsksLoan && quest.IsPromised))
        {
            if (quest.Goods is { } goods)
            {
                change.Deliver(goods);
                change.PayFor(quest, quest.Gold);
            }
            else if (quest.Relic is { } relic)
            {
                Relic one = change.Now.Relic(relic);
                Amount gold = change.Now.GoldFor(quest, one);
                change.RemoveRelic(relic);
                change.PayFor(quest, gold, one);
            }
            else if (quest.Who is { } captive && CanGo(change.Now, captive))
            {
                Amount gold = change.Now.GoldFor(quest, captive);
                change.PayFor(quest, gold);
                change.Leave(captive, Departure.HandedOver);
            }
        }
        foreach (Id<Unit> captive in Leaving(change.Now))
        {
            Amount gold = change.Now.PriceOf(captive);
            change.Gain(Holdings.Gold, gold, Line.Of("trade/captive-sold", ("who", new Somebody(captive))));
            change.Leave(captive, Departure.Sold);
            change.Tell(new CaptiveSold(captive, gold));
        }
    }

    /// <summary>The mercs who were lent are paid for.</summary>
    internal static void PayLoans(Change change)
    {
        foreach (SideQuest quest in change.Now.SideQuests())
        {
            if (quest is not { Asks: AsksLoan asks, Who: { } merc }) continue;
            change.PayFor(quest, change.Now.GoldFor(quest, merc));
            change.GiveXp(merc, asks.Skill, change.Now.XpOf(quest), Teacher.Loan);
        }
    }

    /// <summary>Nobody waits longer. A captive in training for one of these goes back to their old place in the row.</summary>
    internal static void Lapse(Change change)
    {
        foreach (SideQuest quest in change.Now.SideQuests().Where(quest => quest.LastWeek <= change.Now.Week()))
        {
            change.Release(quest.Id);
            change.Drop(TradeState.SideQuests, quest.Id);
            change.Tell(new SideQuestLapsed(quest));
        }
    }

    private static void PayFor(this Change change, SideQuest quest, Amount gold, Relic? relic = null)
    {
        change.Drop(TradeState.SideQuests, quest.Id);
        change.Gain(Holdings.Gold, gold, ForSideQuest);
        if (quest.Loot.Count > 0) change.GiveLoot(quest.Loot, new(ForSideQuest, WeWereThere: false));
        if (quest.Deal is { } deal) change.PayFavour(deal, ForSideQuest);
        change.Tell(new SideQuestDone(quest, gold) { Relic = relic });
    }

    /// <summary>Whoever is to be sold once they obey goes rather to somebody who pays more for them.</summary>
    private static void FindBuyers(Change change)
    {
        foreach (Id<Unit> captive in Marked(change.Now))
        {
            Reading now = change.Now;
            SideQuest? best = now.SideQuests().Where(quest => !quest.IsPromised && quest.Asks is AsksCaptive asks && Promising.Fits(now, asks, captive) && now.GoldFor(quest, captive) > now.PriceOf(captive))
                .MaxBy(quest => now.GoldFor(quest, captive));
            if (best is not null) change.PromiseCaptive(best.Id, captive);
        }
    }

    private static IEnumerable<Id<Unit>> Marked(Reading reading) =>
        reading.Captives().Where(captive => reading.MarkOf(captive) == Mark.TrainThenSell && reading.SideQuestOf(captive) is null && !reading.IsForSale(captive) && CanGo(reading, captive));

    /// <summary>Whom nobody else wants.</summary>
    private static Seq<Id<Unit>> Leaving(Reading reading) => reading.Able<SellsCaptives>().Count == 0 ? []
        : reading.Captives().Where(captive => reading.IsForSale(captive) && CanGo(reading, captive)).Concat(Marked(reading)).ToSeq();

    private static bool CanGo(Reading reading, Id<Unit> captive) => reading.IsTrained(captive) && reading.WhyOnTheRun(captive) is null && reading.LeavesBy(captive) is null && reading.LessonOf(captive) is null;
}
