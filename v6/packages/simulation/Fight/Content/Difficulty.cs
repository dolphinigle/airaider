using Misfits.Core;

namespace Misfits.Fight;

/// <summary>Easy to nightmare: how hard a quest is, and with it its foes, its checks and what it brings. Each module has its own numbers for it.</summary>
/// <param name="Order">From the easiest, 1.</param>
[Words("name")]
public sealed record Difficulty(Key<Difficulty> Key, int Order) : IRow<Difficulty>;
