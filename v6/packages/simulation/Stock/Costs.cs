using Misfits.Core;

namespace Misfits.Stock;

/// <summary>What can stand in a price: gold, Prestige and every good.</summary>
public static class Costs
{
    public static readonly Holding Gold = new("gold"), Prestige = new("prestige");

    /// <summary>What is wrong with a price in content: somebody would have to pay what nobody can have.</summary>
    public static IEnumerable<string> FaultsOf(Reading reading, Cost cost) =>
        from price in cost.Pays.Concat(cost.Holds)
        from fault in FaultsOf(reading, price)
        select fault;

    private static IEnumerable<string> FaultsOf(Reading reading, Price price)
    {
        if (price.HowMuch <= Amount.Zero) yield return $"it costs {price.HowMuch} {price.What}.";
        if (price.What != Gold && price.What != Prestige && !reading.Defs<Good>().Any(good => good.Key.Name == price.What.Name)) yield return $"it costs {price.What}, which is neither gold, prestige nor a good.";
    }
}
