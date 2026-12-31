using Misfits.Core;
using Misfits.Units;

namespace Misfits.Captives;

/// <summary>What must be true of recoveries, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<RecoveryTime>(OfTime);
        to.Check<TraitInRecovery>(OfTrait);
    }

    private static IEnumerable<string> OfTime(Reading reading, RecoveryTime time)
    {
        if (time.Weeks.Count != Star.All.Count || time.Weeks.Any(weeks => weeks < 1)) yield return "it needs whole weeks for each of the nine stars.";
        if (reading.Defs<RecoveryTime>().Count(other => other.TeacherLevel == time.TeacherLevel) > 1) yield return "two rows have the same level.";
        if (time.TeacherLevel > 1 && !reading.Defs<RecoveryTime>().Any(other => other.TeacherLevel == time.TeacherLevel - 1)) yield return "the level below is missing.";
    }

    private static IEnumerable<string> OfTrait(Reading reading, TraitInRecovery row)
    {
        if (row.Becomes is not (Standing.Merc or Standing.Thrall)) yield return "captives become mercs or thralls.";
        if (reading.Defs<TraitInRecovery>().Count(other => other.Trait == row.Trait && other.Becomes == row.Becomes) > 1) yield return $"another row says what {row.Trait} does.";
    }
}
