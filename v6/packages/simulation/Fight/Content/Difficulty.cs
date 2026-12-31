using Misfits.Core;

namespace Misfits.Fight;

/// <summary>Easy to nightmare: how hard a quest is, and with it all its fights.</summary>
/// <param name="Order">The easiest first.</param>
/// <param name="Items">What the battle items a squad takes along are expected to add to its damage.</param>
/// <param name="LastLeader">Who leads the foes of the last fight.</param>
/// <param name="LastLength">What an ordinary squad needs for the last fight.</param>
/// <param name="Stars">Of a starred mod, all as likely.</param>
/// <param name="BossMods">How many starred mods a boss has.</param>
[Words("name")]
public sealed record Difficulty(Key<Difficulty> Key, int Order, Share Items, Rank LastLeader, Time LastLength, Seq<Star> Stars, int BossMods) : IRow<Difficulty>
{
    /// <summary>The starred mod every elite has here. None: any of them.</summary>
    public Key<FoeMod>? EliteAlways { get; init; }
    /// <summary>The foes of a fight are worth so much less.</summary>
    public AnyShare? Easier { get; init; }
}
