using Misfits.Core;
using Misfits.Testing;
using Xunit;

namespace Misfits.Calendar.Tests;

public sealed class DateTests
{
    private static readonly Key<Season> Winter = new("winter"), Spring = new("spring");
    private static readonly TestGame First = new(new CalendarModule());
    private readonly TestGame _game = Started(at: 2);

    [Theory]
    [InlineData(1, 2, 1, "spring", 2)]
    [InlineData(3, 4, 1, "spring", 4)]
    [InlineData(4, 5, 1, "summer", 1)]
    [InlineData(12, 13, 1, "winter", 1)]
    [InlineData(15, 16, 1, "winter", 4)]
    [InlineData(16, 1, 2, "spring", 1)]
    [InlineData(28, 13, 2, "winter", 1)]
    public void ACompanyBeginsInTheSecondWeekOfSpring(int week, int weekOfYear, int year, string season, int weekOfSeason)
    {
        Reading now = _game.Now;
        Assert.Equal((weekOfYear, year, season, weekOfSeason), (now.WeekOfYear(week), now.Year(week), now.SeasonOf(week).Key.Name, now.WeekOfSeason(week)));
    }

    [Fact]
    public void ThatIsWhatTheNumbersSay() => Assert.Equal((2, 4), (_game.Now.The<CalendarNumbers>().StartsAt, _game.Now.The<CalendarNumbers>().WinterIsSeen));

    [Theory]
    [InlineData(7, 12, 15, 5)]
    [InlineData(8, 12, 15, 4)]
    [InlineData(12, 12, 15, 0)]
    [InlineData(14, 12, 15, 0)]
    [InlineData(16, 28, 31, 12)]
    public void TheNextWinterIsKnown(int from, int first, int last, int @in) => Assert.Equal(new Coming(first, last, @in), _game.Now.Next(Winter, from));

    [Fact]
    public void AScenarioMayBeginElsewhere()
    {
        Reading now = Started(at: 13).Now;
        Assert.Equal((1, "winter", 1), (now.Year(1), now.SeasonOf(1).Key.Name, now.WeekOfSeason(1)));
        Assert.Equal((2, "spring", 1), (now.Year(5), now.SeasonOf(5).Key.Name, now.WeekOfSeason(5)));
    }

    [Fact]
    public void AYearHasItsWeeksAndTheFirstHasOneLess()
    {
        Assert.Equal(Enumerable.Range(1, 15), _game.Now.WeeksOf(1));
        Assert.Equal(Enumerable.Range(16, 16), _game.Now.WeeksOf(2));
        Assert.Equal(Enumerable.Range(1, 4), Started(at: 13).Now.WeeksOf(1));
    }

    [Fact]
    public void AYearHasNoSeventeenthWeek() => Assert.Throws<ArgumentOutOfRangeException>(() => _game.Do(change => change.StartAt(17)));

    [Fact]
    public void TheDateNeverRunsBackAndNeverSkips()
    {
        List<int> firstOfYear = [];
        for (int week = 1; week <= 200; week++)
        {
            Assert.Equal(week, _game.Now.Week());
            int before = _game.Now.WeekOfYear(week);
            if (_game.Now.Holds([new FirstWeekOfYear()], Cast.Nobody)) firstOfYear.Add(week);
            Seq<Fact> told = _game.Do(CalendarModule.WeekTurns);
            Assert.Equal(before % 16 + 1, _game.Now.WeekOfYear(week + 1));
            Assert.Equal(new WeekTurned(week + 1), told[0]);
        }
        Assert.Equal([16, 32, 48], firstOfYear.Take(3));
    }

    [Fact]
    public void ASeasonBeginsWithItsFirstWeek()
    {
        Assert.Single(_game.Do(CalendarModule.WeekTurns));
        _game.Do(CalendarModule.WeekTurns);
        Assert.Equal([new WeekTurned(4), new SeasonTurned(new("summer"), Year: 1)], _game.Do(CalendarModule.WeekTurns));
        for (int week = 4; week < 15; week++) _game.Do(CalendarModule.WeekTurns);
        Assert.Contains(new SeasonTurned(Spring, Year: 2), _game.Do(CalendarModule.WeekTurns));
    }

    [Fact]
    public void ContentAsksForTheSeason()
    {
        Assert.True(_game.Now.Holds([new SeasonIs(Spring)], Cast.Nobody));
        Assert.False(_game.Now.Holds([new SeasonIs(Winter)], Cast.Nobody));
    }

    [Fact]
    public void ADateIsSaid()
    {
        Line date = _game.Now.DateOf(30);
        Assert.Equal("calendar/date", date.Key);
        Assert.Equal([new("year", Amount.Of(2)), new("season", Line.Of("calendar/seasons/winter/name")), new("week", Amount.Of(3))], date.With);
    }

    private static TestGame Started(int at)
    {
        TestGame game = First.Again();
        game.Do(change => change.StartAt(at));
        return game;
    }
}
