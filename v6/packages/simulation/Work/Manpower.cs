using Misfits.Core;
using Misfits.Units;

namespace Misfits.Work;

public sealed record ManpowerAtLeast(Amount Limit) : Condition;

/// <summary>The whole company, idle or not, would take so much of it.</summary>
public sealed record CompanyTakes(Amount AtLeast) : Condition;

/// <summary>How many can be at work at once. Too many people never keep anybody from joining, only the week from ending.</summary>
public static class Manpower
{
    /// <summary>With its reasons.</summary>
    public static Sum<Amount> ManpowerLimit(this Reading reading) => reading.Raise(WorkModule.Manpower, reading.The<WorkNumbers>().Manpower);

    /// <summary>What everybody with work to do takes of it, home or away.</summary>
    public static Amount ManpowerAtWork(this Reading reading) =>
        reading.Here().Where(unit => IsAtWork(reading, unit)).Aggregate(Amount.Zero, (sum, unit) => sum + Takes(reading.The<WorkNumbers>(), reading.Unit(unit).Standing));

    /// <summary>What the whole company would take if everybody had work: this is how big it is. Whoever is on the run isn't counted.</summary>
    public static Amount ManpowerOfCompany(this Reading reading) =>
        reading.Here().Where(unit => reading.WhyAway(unit) != DutyKind.Escaped).Aggregate(Amount.Zero, (sum, unit) => sum + reading.ManpowerOf(reading.Unit(unit).Standing));

    /// <summary>What one of them takes of it at work.</summary>
    public static Amount ManpowerOf(this Reading reading, Standing standing) => Takes(reading.The<WorkNumbers>(), standing);

    /// <summary>So much must have nothing to do before the week can end.</summary>
    public static Amount OverManpower(this Reading reading) => reading.ManpowerAtWork() - reading.ManpowerLimit().Total is var over && over > Amount.Zero ? over : Amount.Zero;

    // Nobody can take somebody on the run off their job, so they don't count. Lessons are only written once the week ends.
    private static bool IsAtWork(Reading reading, Id<Unit> unit) => reading.WhyAway(unit) switch
    {
        DutyKind.Planned or DutyKind.OnQuest or DutyKind.OnLoan => true,
        DutyKind.Escaped => false,
        _ => reading.SeatOf(unit) is { } seat && reading.JobOf(seat)!.IsWork,
    };

    private static Amount Takes(WorkNumbers numbers, Standing standing) => standing switch { Standing.Merc => numbers.MercTakes, Standing.Thrall => numbers.ThrallTakes, _ => Amount.Zero };
}
