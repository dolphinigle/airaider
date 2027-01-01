using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Records;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Week;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The newspaper: what was printed, with the faces and names of those in it, and what is still to come.</summary>
public sealed class NewspaperTests
{
    private const int Weeks = 12;

    [Fact]
    public void EveryWeekOfAFullFortHasItsPaper()
    {
        TestGame game = FullFort.New();
        int fronts = 0;
        for (int week = 0; week < Weeks; week++)
        {
            game.Must(new EndWeek());
            NewspaperView paper = game.Now.NewspaperView(game.Now.Week());
            Paper printed = game.Now.PaperOf(paper.Week)!;
            Assert.Equal(printed.News, paper.News.Select(news => news.News).ToSeq());
            Assert.Equal(printed.Middle.Select(engraving => $"paper/news/{engraving}").ToSeq(), paper.Middle.Select(engraved => engraved.Picture).ToSeq());
            Assert.Equal(game.Now.StoriesOf(paper.Week), paper.Front.Select(story => story.Story).ToSeq());
            Assert.Equal(printed.OnTheFront.Count, paper.Front.Count(story => story.Says is not null));
            Assert.Equal(printed.News.Count(news => news.Comment is not null), paper.News.Count(news => news.Says is not null));
            Assert.All(paper.ComingUp, coming => Assert.InRange(coming.In, 1, 5));
            Assert.Equal(paper.Week, paper.Weeks.Index().Single(tile => tile.Item.IsThis).Index + paper.Week - game.Now.WeekOfYear(paper.Week) + 1);
            fronts += paper.Front.Count;
        }
        Assert.InRange(fronts, 1, 2 * Weeks);
    }

    [Fact]
    public void AnOldOneKeepsItsStoriesAndForeseesNothing()
    {
        TestGame game = FullFort.New();
        game.Must(new EndWeek());
        NewspaperView fresh = game.Now.NewspaperView(game.Now.Week());
        game.Must(new EndWeek());
        NewspaperView old = game.Now.NewspaperView(fresh.Week);
        Assert.Equal((fresh.News.Select(news => news.News).ToSeq(), fresh.Front.Select(story => story.Picture).ToSeq(), fresh.Side), (old.News.Select(news => news.News).ToSeq(), old.Front.Select(story => story.Picture).ToSeq(), old.Side));
        Assert.Empty(old.ComingUp);
    }

    [Fact]
    public void TheFirstYearShowsTheWeekBeforeTheCompanyToo()
    {
        Seq<WeekTileView> tiles = Company.New().Now.NewspaperView(1).Weeks;
        Assert.Equal(16, tiles.Count);
        Assert.Equal(["spring", "summer", "autumn", "winter"], tiles.Select(tile => tile.Season.Name).Distinct());
        Assert.Equal(Enumerable.Range(0, 16).Select(week => week % 4 + 1), tiles.Select(tile => tile.OfSeason));
        Assert.Single(tiles, tile => tile.IsThis);
    }
}
