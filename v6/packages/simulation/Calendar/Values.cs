using Misfits.Core;

namespace Misfits.Calendar;

/// <summary>When a season is, seen from a week. In is 0 while it is there.</summary>
public sealed record Coming(int First, int Last, int In);

/// <summary>What a week of play means: its year, its season. Any week may be asked for, past or to come.</summary>
public static class Dates
{
    /// <summary>The week that is being played.</summary>
    public static int Week(this Reading reading) => reading.Of(Date.Pen.Part).Week;

    public static int WeeksInYear(this Reading reading) => reading.Defs<Season>().Sum(season => season.Weeks);

    public static int WeekOfYear(this Reading reading, int week) => SinceTheFirstSpring(reading, week) % reading.WeeksInYear() + 1;

    public static int Year(this Reading reading, int week) => SinceTheFirstSpring(reading, week) / reading.WeeksInYear() + 1;

    /// <summary>The weeks of play in it, also those to come. The first year has one less: play begins in its second week.</summary>
    public static IEnumerable<int> WeeksOf(this Reading reading, int year)
    {
        int last = year * reading.WeeksInYear() - (reading.Of(Date.Pen.Part).StartsAt - 1), first = Math.Max(1, last - reading.WeeksInYear() + 1);
        return Enumerable.Range(first, last - first + 1);
    }

    public static Season SeasonOf(this Reading reading, int week) => InSeason(reading, week).Season;

    public static int WeekOfSeason(this Reading reading, int week) => InSeason(reading, week).Week;

    /// <summary>The season that is or comes next, seen from this week.</summary>
    public static Coming Next(this Reading reading, Key<Season> season, int from)
    {
        int first = reading.SeasonOf(from).Key == season ? from - reading.WeekOfSeason(from) + 1 : from + 1;
        while (reading.SeasonOf(first).Key != season) first++;
        return new(first, first + reading.Def(season).Weeks - 1, Math.Max(0, first - from));
    }

    /// <summary>Year 2, Winter, week 3.</summary>
    public static Line DateOf(this Reading reading, int week) => Said(reading, week, "calendar/date");

    /// <summary>Y2 Winter 3.</summary>
    public static Line ShortDateOf(this Reading reading, int week) => Said(reading, week, "calendar/short-date");

    private static Line Said(Reading reading, int week, string text) => Line.Of(text,
        ("year", Amount.Of(reading.Year(week))), ("season", reading.NameOf(reading.SeasonOf(week).Key)), ("week", Amount.Of(reading.WeekOfSeason(week))));

    private static int SinceTheFirstSpring(Reading reading, int week) => week - 1 + reading.Of(Date.Pen.Part).StartsAt - 1;

    private static (Season Season, int Week) InSeason(Reading reading, int week)
    {
        int left = reading.WeekOfYear(week);
        foreach (Season season in reading.Defs<Season>().OrderBy(season => season.Order))
        {
            if (left <= season.Weeks) return (season, left);
            left -= season.Weeks;
        }
        throw new InvalidOperationException($"Week {week} is in no season.");
    }
}
