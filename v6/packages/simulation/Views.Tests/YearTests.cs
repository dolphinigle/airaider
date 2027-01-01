using Misfits.Calendar;
using Misfits.Core;
using Misfits.Records;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Week;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>A year's page, and the year before in the middle of a year's first paper.</summary>
public sealed class YearTests
{
    [Fact]
    public void AYearsFirstPaperTellsOfTheYearBefore()
    {
        TestGame game = FullFort.New();
        do
        {
            Assert.Null(game.Now.NewspaperView(game.Now.Week()).Edition);
            game.Must(new EndWeek());
        }
        while (game.Now.WeekOfYear(game.Now.Week()) != 1);

        int first = game.Now.Week(), year = game.Now.Year(first) - 1;
        EditionView edition = game.Now.NewspaperView(first).Edition!;
        YearView page = game.Now.YearView(year);
        ToldStory[] all = [.. page.Weeks.SelectMany(week => week.Stories)];
        Assert.Equal((year, true), (edition.Year, page.IsOver));
        Assert.Equal(all.Max(story => story.Star), edition.Greatest!.Story.Star);
        Assert.Equal(game.Now.AwardsOf(year).Take(4).Select(award => award.Award), edition.People.Select(person => person.Award));
        Assert.Equal(edition.Seasons.Select(best => best.Season).Distinct().Count(), edition.Seasons.Count);
        Assert.DoesNotContain(edition.Greatest.Story, edition.Seasons.Select(best => best.Story));
        Assert.All(edition.Seasons, best => Assert.Equal(page.Weeks.Where(week => week.Season == best.Season).SelectMany(week => week.Stories).Where(story => story != edition.Greatest.Story).Max(story => story.Star), best.Story.Star));

        // A quest's picture has the place of its last fight, and whom they met there.
        ToldStory.OfQuest[] quests = [.. all.OfType<ToldStory.OfQuest>()];
        Assert.All(quests, quest => Assert.InRange(quest.Foes.Count, 1, 3));
        Assert.All(quests, quest => Assert.True(quest.Where.Picture is not null || quest.Where.Building is not null));

        game.Must(new EndWeek());
        Assert.Equal(edition.Greatest, game.Now.NewspaperView(first).Edition!.Greatest);
        Assert.False(game.Now.YearView(year + 1).IsOver);
        Assert.Empty(game.Now.YearView(year + 1).Awards);
        TheWeeksLieInTheCellar(game, year, first);
    }

    /// <summary>Of the year that is over every week that was played, of the running one those until now.</summary>
    private static void TheWeeksLieInTheCellar(TestGame game, int year, int first)
    {
        YearOfPapersView over = game.Now.YearOfPapersView(year), running = game.Now.YearOfPapersView(year + 1);
        Assert.Equal((true, false, true), (over.IsOver, running.IsOver, game.Now.HasOldPapers()));
        Assert.Equal(Enumerable.Range(1, 16), over.Weeks.Select(week => week.OfYear));
        Assert.Equal(game.Now.NewspaperView(first).Edition, over.Review);
        int?[] played = [.. over.Weeks.Select(week => week.Week)];
        Assert.Equal(Enumerable.Range(Math.Max(1, first - 16), Math.Min(16, first - 1)), played.OfType<int>());
        Assert.Equal([first, first + 1], running.Weeks.Select(week => week.Week).OfType<int>());
        Assert.All(running.Weeks.Skip(2), week => Assert.Equal((null, null), (week.Star, week.Picture)));
        foreach (PaperOfWeekView week in over.Weeks.Where(week => week.Week is not null))
        {
            NewspaperView paper = game.Now.NewspaperView(week.Week!.Value);
            Assert.Equal(paper.Front.Count == 0 ? null : paper.Front.Max(story => story.Star), week.Star);
            if (paper.Front.Count > 0) Assert.Equal(paper.Front[0].Picture, week.Picture);
        }
        Assert.Contains(running.Weeks, week => week.Brings is not null);
        Assert.All(over.Weeks, week => Assert.Null(week.Brings));
    }

    [Fact]
    public void TheCalendarSaysWhatWinterDoes()
    {
        CalendarView calendar = Company.New().Now.CalendarView(1);
        Assert.Equal(["spring", "summer", "autumn", "winter"], calendar.Seasons.Select(band => band.Season.Name));
        Assert.Equal([0, 0, 0, 2], calendar.Seasons.Select(band => band.Does.Count));
        Assert.Null(calendar.GoesOn);
    }

    [Fact]
    public void TheFirstYearHasNoPaperOfTheWeekBeforeTheCompany()
    {
        Reading now = Company.New().Now;
        Assert.Equal((false, 16), (now.HasOldPapers(), now.YearOfPapersView(1).Weeks.Count));
        Assert.Equal([now.WeekOfYear(now.Week())], now.YearOfPapersView(1).Weeks.Where(week => week.Week is not null).Select(week => week.OfYear));
    }
}
