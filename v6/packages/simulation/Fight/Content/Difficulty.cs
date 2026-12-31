using Misfits.Core;

namespace Misfits.Fight;

/// <summary>Easy to nightmare: how hard a quest is, and with it all its fights.</summary>
/// <param name="Order">The easiest first.</param>
/// <param name="Items">What the battle items a squad takes along are expected to add to its damage.</param>
[Words("name")]
public sealed record Difficulty(Key<Difficulty> Key, int Order, Share Items) : IRow<Difficulty>;
