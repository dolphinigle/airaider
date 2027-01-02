using Misfits.Calendar;
using Misfits.Core;
using Misfits.Modules;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The report's sheet, on a large company after a week.</summary>
public sealed class WeekReportTests
{
    private readonly TestGame _game = FullFort.New();
    private readonly WeekReportView _report;

    public WeekReportTests()
    {
        _game.Must(new EndWeek());
        _report = _game.Now.WeekReportView()!;
    }

    [Fact]
    public void ItsGoldIsThatOfTheBooks()
    {
        Assert.Equal(_game.Now.Week() - 1, _report.Week);
        Assert.Equal(_game.Now.LastWeek(Holdings.Gold).Entries.Aggregate(Amount.Zero, (sum, entry) => sum + entry.Amount), _report.Gold.Change);
        Assert.Equal(_report.Gold.Change, _report.Gold.Rows.Aggregate(Amount.Zero, (sum, row) => sum + row.HowMuch));
        Assert.Equal(_report.Gold.Rows.Select(row => row.By).Distinct().Order(), _report.Gold.Rows.Select(row => row.By));
        Assert.Contains(_report.Gold.Rows, row => row.By == GoldBy.Wages && row.HowMuch < Amount.Zero);
    }

    /// <summary>"38.3 of 45, Lv 11": it is enough for level 10.</summary>
    [Fact]
    public void SpiritsSayWhatTheNextLevelAsks()
    {
        Assert.All(new[] { _report.Morale!, _report.Terror! }, one => Assert.True(one.Needed is null || one.Needed > one.Now));
        Assert.InRange(_report.Morale!.Before.Count, 1, 10);
        Assert.Equal(_report.Morale.Now, _report.Morale.Before[^1]);
    }

    [Fact]
    public void NobodyStandsInItTwice()
    {
        Id<Unit>[] rose = [.. _report.Levels.Concat(_report.Skills).Select(one => one.Who.Unit)];
        Assert.Equal(rose.Distinct(), rose);
        Assert.All(_report.Levels, one => Assert.NotNull(one.Level));
        Assert.All(_report.Skills, one => Assert.NotEmpty(one.Skills));
        Assert.All(_report.HeldBack, one => Assert.True(one.Has < one.Lacks));
        Assert.Equal(_report.Says.Select(one => one.Beside).Distinct().Count(), _report.Says.Count);
    }

    [Fact]
    public void EveryBuildingThatMadeSomethingIsInIt()
    {
        Assert.NotEmpty(_report.Buildings);
        Assert.Equal(_report.Buildings.Select(one => one.Building).Distinct().Count(), _report.Buildings.Count);
        Assert.All(_report.RunningOut, one => Assert.True(one.Used > one.Made));
    }

    /// <summary>D-1103 point 4598: it is never empty, also when next to nothing stands and nobody has risen.</summary>
    [Fact]
    public void AVeryFirstWeekHasItsBuildingsAndWhoWorked()
    {
        TestGame game = new(GameModules.All());
        game.Begins();
        game.Must(new EndWeek());
        WeekReportView report = game.Now.WeekReportView()!;
        Assert.NotEmpty(report.Buildings);
        Assert.NotEmpty(report.Levels.Concat(report.Worked));
        Assert.All(report.Worked, one => Assert.True(one is { Level: null, Way: not null, Skills.Count: 1 }));
        Assert.Equal(report.Made.Count, report.Made.Select(one => one.Good).Distinct().Count());
        Assert.Equal(report.Buildings.OrderBy(one => one.Made is null), report.Buildings);
    }

    /// <summary>Before the first week is over there is nothing to tell.</summary>
    [Fact]
    public void ANewCompanyHasNone() => Assert.Null(Company.New().Now.WeekReportView());

    /// <summary>The company its pictures are taken with.</summary>
    [Fact]
    public void ABusyWeekHasSomethingForEveryPart()
    {
        TestGame game = BusyWeek.New();
        game.Must(new EndWeek());
        WeekReportView report = game.Now.WeekReportView()!;
        (string What, int HowMany)[] parts =
        [
            ("levels", report.Levels.Count), ("skills", report.Skills.Count), ("held back", report.HeldBack.Count), ("side quests", report.SideQuests.Count),
            ("lessons", report.Lessons.Count), ("running out", report.RunningOut.Count), ("captives", report.Captives.Count),
        ];
        Assert.Equal("", string.Join(", ", parts.Where(part => part.HowMany == 0).Select(part => part.What)));
        Assert.NotNull(report.Quest);
    }
}
