using Misfits.Core;

namespace Misfits.Calendar;

public static class Turning
{
    /// <summary>Once, before the first week: a scenario may begin in another season.</summary>
    public static void StartAt(this Change change, int weekOfYear)
    {
        if (weekOfYear < 1 || weekOfYear > change.Now.WeeksInYear()) throw new ArgumentOutOfRangeException(nameof(weekOfYear));
        change.Set(Date.Pen, new(Week: 1, weekOfYear));
    }

    internal static void Turn(Change change)
    {
        Date date = change.Now.Of(Date.Pen.Part);
        change.Set(Date.Pen, date with { Week = date.Week + 1 });
        change.Tell(new WeekTurned(date.Week + 1));
        if (change.Now.WeekOfSeason(date.Week + 1) == 1) change.Tell(new SeasonTurned(change.Now.SeasonOf(date.Week + 1).Key, change.Now.Year(date.Week + 1)));
    }
}
