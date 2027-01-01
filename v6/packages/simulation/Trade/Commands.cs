using Misfits.Core;
using Misfits.Relics;
using Misfits.Units;

namespace Misfits.Trade;

/// <summary>A whole basket at the Market: all of it or nothing.</summary>
public sealed record BuyGoods(Seq<Price> Goods) : Command;

/// <summary>What is missing for something, and then the thing itself.</summary>
public sealed record BuyMissing(Command For) : Command;

/// <summary>For the season in which the Market is shut, as far as the gold goes.</summary>
/// <param name="AWeek">What the fort will lack in a week of it. The forecast knows; the most needed first.</param>
public sealed record StockUp(Seq<Price> AWeek) : Command;

/// <summary>The goods are put aside, and go at the end of the week.</summary>
public sealed record Deliver(Id<SideQuest> For) : Command;

/// <summary>A merc works there for this week. Another one may take their place.</summary>
public sealed record Lend(Id<SideQuest> For, Id<Unit> Merc) : Command;

/// <summary>At the end of the week; who doesn't obey yet is trained first, and goes once they do.</summary>
public sealed record HandOver(Id<SideQuest> For, Id<Unit> Captive) : Command;

/// <summary>At the end of the week. Who carries it has it until then.</summary>
public sealed record HandOverRelic(Id<SideQuest> For, Id<Relic> Relic) : Command;

/// <summary>Nothing is promised to them any more: goods, a merc, a captive or a relic.</summary>
public sealed record TakeBack(Id<SideQuest> From) : Command;

/// <summary>Its place is free, and somebody else comes next week.</summary>
public sealed record TurnDown(Id<SideQuest> SideQuest) : Command;

/// <summary>To the Captive Market, at the end of the week.</summary>
public sealed record SellCaptive(Id<Unit> Captive) : Command;

public sealed record KeepCaptive(Id<Unit> Captive) : Command;
