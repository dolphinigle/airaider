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
        to.Check<CaptiveNumbers>((_, numbers) => numbers.Prices.Count == Star.All.Count && numbers.Prices.SequenceEqual(numbers.Prices.Order()) ? [] : ["it needs a price for each of the nine stars, and no higher star is cheaper."]);
        to.Check<Conversion>(OfConversion);
    }

    private static IEnumerable<string> OfConversion(Reading reading, Conversion way)
    {
        if (way.As is not (Standing.Merc or Standing.Thrall)) yield return "captives become mercs or thralls.";
        if (reading.Defs<Conversion>().Count(other => other.As == way.As) > 1) yield return "another row says how.";
        if (reading.Def(way.Mood) is { Points: >= 0 } or { Always: not null }) yield return $"{way.Mood} must take a share of Morale or Terror.";
    }

    private static IEnumerable<string> OfTime(Reading reading, RecoveryTime time)
    {
        if (time.Weeks.Count != Star.All.Count || time.Weeks.Any(weeks => weeks < 1)) yield return "it needs whole weeks for each of the nine stars.";
        if (reading.Defs<RecoveryTime>().Count(other => other.TeacherLevel == time.TeacherLevel) > 1) yield return "two rows have the same level.";
        if (time.TeacherLevel > 1 && !reading.Defs<RecoveryTime>().Any(other => other.TeacherLevel == time.TeacherLevel - 1)) yield return "the level below is missing.";
        if (reading.Defs<RecoveryTime>().Any(other => other.TeacherLevel < time.TeacherLevel && other.Work >= time.Work)) yield return "a teacher of a lower level gets as much done.";
    }

    private static IEnumerable<string> OfTrait(Reading reading, TraitInRecovery row)
    {
        if (row.Becomes is not (Standing.Merc or Standing.Thrall)) yield return "captives become mercs or thralls.";
        if (reading.Defs<TraitInRecovery>().Count(other => other.Trait == row.Trait && other.Becomes == row.Becomes) > 1) yield return $"another row says what {row.Trait} does.";
    }
}
