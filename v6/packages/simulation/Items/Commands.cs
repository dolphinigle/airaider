using Misfits.Core;

namespace Misfits.Items;

/// <summary>It is used up, and what it does can't be undone.</summary>
public sealed record UseItem(Item Item, UseTarget On) : Command;

public sealed record SellItem(Item Item) : Command;
