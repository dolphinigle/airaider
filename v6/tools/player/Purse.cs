using Misfits.Core;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Trade;

namespace Misfits.Player;

/// <summary>Spends what isn't needed for the next wages.</summary>
internal sealed class Purse(Hands hands)
{
    private const int WeeksOfWagesKept = 2;

    private Reading Now => hands.Now;

    public Amount Spare => Now.Free(Holdings.Gold) - Now.WagesOfAWeek() * WeeksOfWagesKept;

    /// <summary>The cheapest of these that can be had, if need be with goods from the Market.</summary>
    public bool BuyCheapest(IEnumerable<Command> wanted)
    {
        foreach (Command command in wanted.OrderBy(WorthOf))
            if (Buy(command)) return true;
        return false;
    }

    public bool Buy(Command command)
    {
        if (Now.CostOf(command) is var cost && GoldIn(cost) > Spare) return false;
        if (hands.Do(command)) return true;
        BuyMissing both = new(command);
        return Now.MissingFor(command).Count > 0 && Now.Refuse(both) is null && GoldIn(cost) + Now.StallPrice(Now.MissingFor(command)) <= Spare && hands.Do(both);
    }

    private static Amount GoldIn(Cost cost) => cost.Pays.Where(price => price.What == Holdings.Gold).Aggregate(Amount.Zero, (sum, price) => sum + price.HowMuch);

    private Amount WorthOf(Command command) => Now.CostOf(command).Pays.Aggregate(Amount.Zero, (sum, price) => sum + (Now.GoodOf(price.What) is { } good ? (Unrounded.Of(price.HowMuch) * Unrounded.Of(Now.WorthInGold(good.Key))).ToAmount() : price.HowMuch));
}
