using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Fort;

/// <param name="Lowest">The deepest floor. The ground is 0.</param>
/// <param name="GoldPerFloor">A place costs it once for every floor between it and the ground, up or down; one on the ground as much as one next to it.</param>
/// <param name="StairReach">How far a stair reaches to each side of its middle, in places.</param>
/// <param name="FirstStair">Where in its room the stair to a new floor stands: beside what is in the middle.</param>
public sealed record FortNumbers(Key<FortNumbers> Key, int Columns, int Lowest, int Highest, Amount GoldPerFloor, Amount StairReach, Amount FirstStair,
    GoldLevelNumbers GoldLevels, TileNumbers Tiles, Seq<AutoNumbers> Auto) : IRow<FortNumbers>
{
    /// <summary>Where the gate stands for good.</summary>
    public int Middle => Columns / 2;
}

/// <summary>The endless use for gold: a building that has everything works a little better for each.</summary>
/// <param name="Gold">What the first costs, the second, and so on. After the last each costs twice the one before.</param>
/// <param name="HoldsFrom">From this one on a gatherer or workshop also keeps Prestige in use for it: so much, then so much more for each.</param>
public sealed record GoldLevelNumbers(int FromTier, int Most, Share Each, Seq<Amount> Gold, int HoldsFrom, Amount Prestige)
{
    /// <param name="level">Counted from 1.</param>
    public Cost CostOf(int level, bool holdsPrestige) => new()
    {
        Pays = [new(Holdings.Gold, level <= Gold.Count ? Gold[level - 1] : Gold[^1] * (1L << (level - Gold.Count)))],
        Holds = holdsPrestige && level >= HoldsFrom ? [new(Holdings.Prestige, Prestige * (level - HoldsFrom + 1))] : [],
    };
}

/// <param name="FromStart">What a building has when it is built.</param>
/// <param name="More">Each one bought costs so much more than the one before.</param>
public sealed record TileNumbers(int FromStart, Amount First, Amount More);

/// <summary>How far a building can choose by itself what it makes.</summary>
public sealed record AutoNumbers(int Tier, Amount Gold);
