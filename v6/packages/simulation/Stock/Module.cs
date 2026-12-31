using Misfits.Core;

namespace Misfits.Stock;

/// <summary>What the fort has: gold, Prestige and goods. What each is for, the systems above know.</summary>
public sealed class StockModule : Module
{
    public override void Add(Registry to) => to.Content<Good>("stock/goods");
}
