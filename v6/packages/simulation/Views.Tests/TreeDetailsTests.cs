using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Work;
using Xunit;

namespace Misfits.Views.Tests;

public sealed class TreeDetailsTests
{
    [Fact]
    public void ABuildingThatStandsNamesItsPeopleAndItsPlaces()
    {
        Reading now = FullFort.New().Now;
        foreach (Building building in now.Buildings())
        {
            TreeDetailsView details = now.TreeDetails(building.Kind);
            Assert.True(details.Rooms > 0);
            if (details.Work is not { } work) continue;
            Assert.True(work.Works);
            Assert.InRange(work.Who.Count, 0, work.Places);
            Assert.All(work.Who, one => Assert.Equal(building.Kind, now.SeatOf(one.Who.Unit)!.Building));
        }
        Assert.Contains(now.Buildings(), building => now.TreeDetails(building.Kind).Work is { Who.Count: > 0 });
    }

    [Fact]
    public void OneThatDoesNotStandNamesTheThreeBestForIt()
    {
        TestGame game = Company.New();
        foreach (BuildingKind kind in game.Now.Defs<BuildingKind>().Where(kind => game.Now.Standing(kind.Key) is null))
        {
            TreeDetailsView details = game.Now.TreeDetails(kind.Key);
            Assert.Equal(0, details.Rooms);
            if (details.Work is not { } work) continue;
            Assert.False(work.Works);
            Assert.InRange(work.Who.Count, 0, 3);
            int[] levels = [.. work.Who.Select(one => one.Skill!.Own)];
            Assert.Equal(levels.OrderDescending(), levels);
        }
    }

    [Theory]
    [InlineData("tavern", Gift.Morale)]
    [InlineData("thrall-mess", Gift.Terror)]
    [InlineData("gate", Gift.Prestige)]
    [InlineData("zoo", Gift.Prestige)]
    [InlineData("watchtower", Gift.Control)]
    [InlineData("prison", Gift.Cells)]
    public void WhatMakesNoGoodsSaysWhatItGives(string building, Gift gives) => Assert.Contains(gives, FullFort.New().Now.TreeDetails(new(building)).Gives);
}
