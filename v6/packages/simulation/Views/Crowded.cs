using Misfits.Core;
using Misfits.Finds;
using Misfits.Retirement;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>Somebody would join, and then there are more people than can be at work at once (D-1103 point 4781). Nothing forbids it: the player is asked first.</summary>
/// <param name="People">The manpower of the whole company with them.</param>
/// <param name="IsHired">Else a captive becomes one of us.</param>
public sealed record CrowdedView(Amount People, Amount Limit, bool IsHired);

public static class CrowdedShown
{
    /// <summary>None: there is room for them, nobody joins by this, or it can't be done anyhow.</summary>
    public static CrowdedView? CrowdedBy(this Reading reading, Command command)
    {
        Standing? joinsAs = command switch { Hire or Rehire => Standing.Merc, Captives.Convert convert => convert.As, _ => null };
        if (joinsAs is not { } standing || reading.Refuse(command) is not null) return null;
        Amount people = reading.ManpowerOfCompany() + reading.ManpowerOf(standing), limit = reading.ManpowerLimit().Total;
        return people > limit ? new(people, limit, command is not Captives.Convert) : null;
    }
}
