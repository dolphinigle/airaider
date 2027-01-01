using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Trade;

/// <summary>What must be true of trade, beyond its form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to) => to.Check<TradeNumbers>((reading, numbers) =>
    {
        int tiers = reading.Defs<Good>().Max(good => good.Tier);
        return Faults(numbers, tiers);
    });

    private static IEnumerable<string> Faults(TradeNumbers numbers, int tiers)
    {
        if (numbers.Markup.Count != tiers || numbers.GoodsPay.Count != tiers) yield return $"goods have {tiers} tiers, and each needs its \"markup\" and its \"goodsPay\".";
        // Else goods bought at the Market could be sold on for more, or a side quest would never pay its bonus.
        else if (numbers.Markup.Zip(numbers.GoodsPay).Any(pair => pair.Second <= Share.All || pair.Second >= pair.First)) yield return "people pay more for a good than it is worth, and less than it costs at the Market.";
        if (numbers.Bonus.Count == 0 || numbers.Bonus.Any(bonus => bonus <= Amount.Zero)) yield return "every level needs a \"bonus\".";
        if (numbers.Office.Weeks <= numbers.Office.MoreOrLess) yield return "a side quest stands at least for the week in which it came.";
        if (numbers.Captives.Most.Count == 0 || numbers.Captives.Most.Any(most => most < numbers.Captives.Least)) yield return "nobody asks for fewer stars at most than at least.";
    }
}
