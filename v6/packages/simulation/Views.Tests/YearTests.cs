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
    }
}
