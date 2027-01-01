using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class PersonPageTests
{
    [Fact]
    public void AMercCanBeDismissedAndThenStays()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking");
        PersonPageView page = game.Now.PersonPage(ann);
        Assert.Equal(ann, page.Who.Unit);
        Assert.NotNull(page.Spirits);
        Assert.NotNull(page.Attack);
        Assert.Equal(page.Who.Skills.Count, page.Skills.Count);
        PersonDeed leaves = Assert.Single(page.Deeds);
        Assert.Equal((DeedKind.Leaves, null), (leaves.Kind, leaves.WhyNot)); // too early to retire: then only this is offered
        game.Must(leaves.Does);
        PersonDeed stays = Assert.Single(game.Now.PersonPage(ann).Deeds);
        Assert.Equal(DeedKind.Stays, stays.Kind);
        game.Must(stays.Does);
        Assert.Equal(DeedKind.Leaves, Assert.Single(game.Now.PersonPage(ann).Deeds).Kind);
    }

    [Fact]
    public void WhatMakesTheirMoraleAddsUpToIt()
    {
        TestGame game = New();
        game.Joins(Standing.Merc, "cooking");
        game.Must(new EndWeek());
        foreach (PersonView person in game.Now.Roster())
        {
            SpiritsPageView spirits = game.Now.PersonPage(person.Unit).Spirits!;
            Assert.Equal(spirits.Now, spirits.Why.Aggregate(Amount.Zero, (sum, reason) => sum + reason.Points));
        }
    }

    [Fact]
    public void ACaptiveHasNeitherMoraleNorWageAndCanGoFree()
    {
        TestGame game = New();
        PersonPageView page = game.Now.PersonPage(game.Joins(Standing.Captive));
        Assert.Equal((null, null, null, null), (page.Spirits, page.Attack, page.Hp, page.Wage));
        Assert.Equal(DeedKind.GoesFree, Assert.Single(page.Deeds).Kind);
        Assert.NotNull(page.Who.Captive);
    }
}
