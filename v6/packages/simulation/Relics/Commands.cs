using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relics;

/// <summary>One a person. What they had before goes to the stock.</summary>
public sealed record GiveRelic(Id<Relic> Relic, Id<Unit> To) : Command;

public sealed record TakeOffRelic(Id<Relic> Relic) : Command;

public sealed record SellRelic(Id<Relic> Relic) : Command;

/// <summary>Two that lie there become one at the end of the week.</summary>
public sealed record PutOnCombinator(Id<Relic> Relic) : Command;

public sealed record TakeOffCombinator(Id<Relic> Relic) : Command;
