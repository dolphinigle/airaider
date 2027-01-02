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

    /// <summary>In the whole fort everything stands that it takes.</summary>
    [Fact]
    public void WhoeverWasACaptiveRecovers()
    {
        TestGame game = FullFort.New();
        (Id<Unit> captive, Command convert) = game.Now.Captives().SelectMany(unit => game.Now.Choices(unit).Where(way => way is { Refused: null, Command: Captives.Convert }).Select(way => (unit, way.Command))).First();
        Assert.NotNull(game.Now.CaptiveDeeds(captive));
        Assert.Null(game.Now.PersonPage(captive).Recovers);
        game.Must(convert);
        game.Must(new EndWeek());
        Assert.Null(game.Now.CaptiveDeeds(captive));
        RecoveringView recovers = game.Now.PersonPage(captive).Recovers!;
        Assert.Equal(game.Now.PersonPage(captive).Who.Recovers, recovers.Weeks);
        Assert.InRange(recovers.WorkLost, Share.Percent(1), Share.All);
    }

    [Fact]
    public void TheOneYouCourtIsAskedWhenYouAreFriends()
    {
        TestGame game = New();
        Id<Unit> you = game.Joins(Standing.Merc), love = game.Joins(Standing.Merc), other = game.Joins(Standing.Merc);
        game.Becomes(you, who => who with { IsAvatar = true });
        foreach (Id<Unit> unit in new[] { love, other }) game.Becomes(unit, who => who with { Traits = [.. who.Traits.Where(trait => game.Now.Def(trait).Group != TraitGroup.Orientation), new("bisexual")] });
        Assert.DoesNotContain(Deeds(you), deed => deed.Kind is DeedKind.IsCourted or DeedKind.TriesForAChild);
        // Nobody hears of it before its step of the ladder (D-1103 point 4711).
        Assert.DoesNotContain(Deeds(love), deed => deed.Kind == DeedKind.IsCourted);
        game.Do(change => change.HasReached(271));
        game.Must(Assert.Single(Deeds(love), deed => deed.Kind == DeedKind.IsCourted).Does);
        Assert.True(game.Now.PersonPage(love).IsLoveInterest);
        Assert.NotNull(Assert.Single(Deeds(love), deed => deed.Kind == DeedKind.IsProposedTo).WhyNot); // they have only just met
        game.Must(Assert.Single(Deeds(love), deed => deed.Kind == DeedKind.IsCourtedNoMore).Does);
        Assert.False(game.Now.PersonPage(love).IsLoveInterest);

        Seq<PersonDeed> Deeds(Id<Unit> unit) => game.Now.PersonPage(unit).Deeds;
    }

    [Fact]
    public void EverybodyIsOnTheListOrOnlyAColleague()
    {
        Reading now = FullFort.New().Now;
        foreach (Id<Unit> unit in now.Company().Take(5))
        {
            CloseToView close = now.CloseTo(unit);
            Assert.Equal(now.Company().Count - 1, close.All.Count(one => one.Opinion is not null) + close.Colleagues);
            Assert.All(close.All.Where(one => one.Kind == CloseKind.Hostile), one => Assert.True(one.Opinion < Amount.Zero));
        }
    }
}
