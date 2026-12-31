using Misfits.Core;

namespace Misfits.Items;

public sealed record ItemGained(Item Item, int HowMany) : Fact;

/// <summary>What came of it was told just before.</summary>
public sealed record ItemUsed(Item Item, UseTarget On) : Fact;

public sealed record ItemSold(Item Item, Amount Gold) : Fact;
