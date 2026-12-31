using Misfits.Core;
using Misfits.Testing;

namespace Misfits.Stock.Tests;

/// <summary>A stock to try things with. Amounts are written as the player reads them: 4.21.</summary>
internal static class StockGame
{
    public static readonly Line Why = Line.Of("test/why");
    public static readonly Holding Gold = Holdings.Gold, Prestige = Holdings.Prestige, Wood = new("wood"), Bread = new("bread"), Vegetables = new("vegetables");

    private static readonly TestGame First = new(new StockModule());

    public static TestGame With(params (Holding What, double HowMuch)[] held) => Holding(First.Again(), held);

    public static TestGame With(IEnumerable<Module> more, params (Holding What, double HowMuch)[] held) => Holding(new([new StockModule(), .. more]), held);

    private static TestGame Holding(TestGame game, (Holding What, double HowMuch)[] held)
    {
        game.Do(change =>
        {
            foreach ((Holding what, double howMuch) in held) change.SetHeld(what, Much(howMuch));
        });
        return game;
    }

    public static Amount Much(double howMuch) => new((long)Math.Round(howMuch * 100));

    public static Seq<Price> Prices(params (Holding What, double HowMuch)[] prices) => prices.Select(price => new Price(price.What, Much(price.HowMuch))).ToSeq();

    public static Cost Pays(params (Holding What, double HowMuch)[] prices) => new() { Pays = Prices(prices) };

    public static Cost Holds(double prestige) => new() { Holds = Prices((Prestige, prestige)) };
}
