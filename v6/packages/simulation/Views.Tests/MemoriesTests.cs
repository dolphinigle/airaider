using Misfits.Calendar;
using Misfits.Core;
using Misfits.Records;
using Misfits.Retirement;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>A page of memories: each with its year, its picture and who else was in it, and what a filter leaves of them.</summary>
public sealed class MemoriesTests
{
    private readonly TestGame _game = FullFort.New();

    [Fact]
    public void EverybodysMemoriesHaveTheirYearAndAPicture()
    {
        for (int week = 0; week < 20; week++) _game.Must(new EndWeek());
        int seen = 0;
        foreach (Id<Unit> unit in _game.Now.Mercs().Concat(_game.Now.Thralls()))
        {
            MemoriesView page = _game.Now.MemoriesView(unit);
            Assert.Equal(_game.Now.MemoriesOf(unit).Select(memory => memory.Says), page.All.Select(memory => memory.Says));
            Assert.Equal(_game.Now.GreatestOf(unit).Count, page.Greatest.Count);
            Assert.Equal(_game.Now.Year(_game.Now.Week()), page.Years[^1]);
            Assert.All(page.All, memory => Assert.Equal((_game.Now.Year(memory.Week), _game.Now.WeekOfYear(memory.Week)), (memory.Year, memory.OfYear)));
            Assert.All(page.All, memory => Assert.Contains(memory.Year, page.Years));
            Assert.Equal(page.All.Count, page.Years.Sum(year => page.Those(MemoryFilter.Nothing, year).Count));
            seen += page.All.Count;
        }
        Assert.True(seen > 50, $"{seen} memories");
    }

    [Fact]
    public void AFilterLeavesWhatFitsAllOfIt()
    {
        for (int week = 0; week < 8; week++) _game.Must(new EndWeek());
        MemoriesView page = _game.Now.Mercs().Select(unit => _game.Now.MemoriesView(unit)).MaxBy(one => one.All.Count)!;
        MemoryView one = page.All.First(memory => memory.With.Count > 0);
        MemoryFilter filter = new(one.Group, one.With[0].Unit, one.Rarity);
        Seq<MemoryView> left = page.Those(filter);
        Assert.Contains(one, left);
        Assert.Equal(page.All.Count(memory => memory.Group == one.Group && memory.With.Any(who => who.Unit == one.With[0].Unit) && memory.Rarity >= one.Rarity), left.Count);
        Assert.Equal(page.All, page.Those(MemoryFilter.Nothing));
        Assert.Empty(page.Those(MemoryFilter.Nothing, year: 99));
    }

    [Fact]
    public void WhoFoundedTheCompanySeesThemselves()
    {
        TestGame game = Company.New();
        Id<Unit> ann = default;
        game.Do(change =>
        {
            ann = change.Make(new(Standing.Merc, Line.Of("test/from")));
            change.Join(ann, Standing.Merc, Arrival.Start);
        });
        // Until the picture of the beginning is there (7.1).
        MemoryView founded = Assert.Single(game.Now.MemoriesView(ann).All);
        Assert.Equal((MemoryRarity.Mythic, ann), (founded.Rarity, Assert.IsType<MemoryShown.OfPerson>(founded.Shown).Who.Unit));
        Assert.Equal([1], game.Now.MemoriesView(ann).Years);
    }
}
