using Misfits.Core;

namespace Misfits.Calendar;

/// <summary>Which week and season it is. It knows nothing of what a season does.</summary>
public sealed class CalendarModule : Module
{
    public static readonly Step WeekTurns = new("the week turns", Turning.Turn);

    public override void Add(Registry to)
    {
        to.Content<Season>("calendar/seasons");
        to.Numbers<CalendarNumbers>("calendar/numbers");
        to.Part(Date.Pen.Part);
        to.Fact<WeekTurned>();
        to.Fact<SeasonTurned>();
        to.Condition<SeasonIs>((reading, asked, _) => reading.SeasonOf(reading.Week()).Key == asked.Season);
        to.Condition<FirstWeekOfYear>((reading, _, _) => reading.WeekOfYear(reading.Week()) == 1);
        ContentRules.Add(to);
    }
}
