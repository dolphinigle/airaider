using Misfits.Core;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>What is added up of everybody in a year.</summary>
public enum YearSum { DamageDealt, DamageTaken, WorkDone, ChecksPassed, XpGained, Wounds, GoldFromLoans }

/// <summary>Goes at the end of a year to whoever has the most of something. Nobody has any: it isn't given.</summary>
/// <param name="Order">The first four given stand on the front of the paper.</param>
[Words("name")]
public sealed record Award(Key<Award> Key, int Order, YearSum Most) : IRow<Award>
{
    /// <summary>None: mercs and thralls both.</summary>
    public Standing? OnlyFor { get; init; }
}
