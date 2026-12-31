using Misfits.Core;

namespace Misfits.Calendar;

/// <summary>What must be true of the seasons, beyond their form.</summary>
internal static class ContentRules
{
    public static void Add(Registry to)
    {
        to.Check<Season>((reading, season) => season.Weeks < 1 || reading.Defs<Season>().Count(other => other.Order == season.Order) > 1 ? ["it has no week, or no place of its own in the year."] : []);
        to.Check<CalendarNumbers>((reading, numbers) => numbers.StartsAt < 1 || numbers.StartsAt > reading.WeeksInYear() ? [$"the year has no week {numbers.StartsAt}."] : []);
    }
}
