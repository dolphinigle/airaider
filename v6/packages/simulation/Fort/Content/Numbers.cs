using Misfits.Core;

namespace Misfits.Fort;

/// <param name="Lowest">The deepest floor. The ground is 0.</param>
/// <param name="GoldPerFloor">A place costs it once for every floor between it and the ground, up or down.</param>
/// <param name="StairReach">How far a stair reaches to each side of its middle, in places.</param>
/// <param name="FirstStair">Where in its room the stair to a new floor stands: beside what is in the middle.</param>
public sealed record FortNumbers(Key<FortNumbers> Key, int Columns, int Lowest, int Highest, Amount GoldPerFloor, Amount StairReach, Amount FirstStair) : IRow<FortNumbers>
{
    /// <summary>Where the gate stands for good.</summary>
    public int Middle => Columns / 2;
}
