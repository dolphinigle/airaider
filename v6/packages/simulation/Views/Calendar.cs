using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Trade;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>The calendar: a year by its weeks, what each season does to the company, and what goes on now.</summary>
/// <param name="GoesOn">What an event did that lasts longest from this week on, if it lasts beyond it. Only in the year that runs.</param>
public sealed record CalendarView(YearOfPapersView Year, Seq<SeasonBandView> Seasons, GoingOnView? GoesOn);

/// <param name="Does">What is shut in it, or makes less: what the fields bear is food.</param>
public sealed record SeasonBandView(Key<Season> Season, Line Name, Seq<Line> Does);

public static class Calendars
{
    private static readonly Derived<int, CalendarView> View = new("the calendar", Of);

    public static CalendarView CalendarView(this Reading reading, int year) => reading.Get(View, year);

    private static CalendarView Of(Reading reading, int year) => new(reading.YearOfPapersView(year),
        reading.Defs<Season>().OrderBy(season => season.Order).Select(season => new SeasonBandView(season.Key, reading.NameOf(season.Key), Does(reading, season.Key))).ToSeq(),
        year == reading.YearNow() ? reading.NewspaperView(reading.Week()).ThisWeek.Where(on => on.Weeks > 1).MaxBy(on => on.Weeks) : null);

    private static Seq<Line> Does(Reading reading, Key<Season> season)
    {
        IEnumerable<Key<BuildingKind>> resting = reading.Defs<Recipe>().GroupBy(recipe => recipe.Building).Where(all => all.Any(recipe => recipe.NotIn.Contains(season))).Select(all => all.Key);
        return [.. resting.Select(building => Line.Of("calendar/rests", ("building", reading.NameOf(building)))), .. reading.The<TradeNumbers>().Stall.Shut == season ? new[] { Line.Of("calendar/market-shut") } : []];
    }
}
