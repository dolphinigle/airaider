using Misfits.Core;
using Misfits.Prestige;
using Misfits.Relations;

namespace Misfits.NewGame;

/// <summary>The player's own person may choose a Love Interest.</summary>
public sealed record MayCourt : Condition;

/// <summary>The Love Interest waits for a step of the ladder, and stands open in every later company from the first day (D-1103 point 4711). Everybody else falls in love when they like.</summary>
public static class Courting
{
    public static bool MayCourt(this Reading reading) => reading.TheCompany() is { MayCourtFromStart: true } || ItsRung(reading) is not { } rung || reading.Paid(rung.Key) is not null;

    internal static void Add(Registry to)
    {
        to.Forbid<ChooseLoveInterest>((reading, _) => reading.MayCourt() ? null : Refusal.Because("prestige/opens-at", ("at", ItsRung(reading)!.At)));
        to.Condition<MayCourt>((reading, _, _) => reading.MayCourt());
    }

    private static Rung? ItsRung(Reading reading) => reading.Rungs().FirstOrDefault(rung => rung.OpensCourting);
}
