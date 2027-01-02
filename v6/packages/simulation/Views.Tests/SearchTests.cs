using Misfits.Core;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>A building that looks for people, from inside.</summary>
public sealed class SearchTests
{
    private static readonly Key<BuildingKind> Inn = new("inn"), Market = new("captive-market");
    private static readonly Key<UpgradeKind> Sign = new("inn/mercs-wanted-sign"), Races = new("inn/races-wanted-notice");

    [Fact]
    public void WhoeverWorksThereFindsSomebodyOfSoManyStars()
    {
        TestGame game = Company.With(Inn, 4);
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "leadership", 12), new Seat(Inn, "recruiter")));
        SearchView search = Of(game, Inn);
        Assert.Equal((FindKind.Recruit, null), (search.Finds, search.WhyNobody));
        Assert.Equal(search.Stars.OrderBy(one => one.Stars), search.Stars);
        Assert.Equal(search.Stars.Count, search.Stars.Select(one => one.Stars).Distinct().Count());
        // Each is rounded for itself.
        Assert.InRange(search.Stars.Sum(one => one.Chance.Parts), Share.Whole - search.Stars.Count, Share.Whole + search.Stars.Count);
    }

    [Fact]
    public void WithoutAWorkerOrAFreePenNobodyComes()
    {
        SearchView empty = Of(Company.With(Inn, 4), Inn);
        Assert.Equal((0, "fort-page/search/nobody-works"), (empty.Stars.Count, empty.WhyNobody?.Key));
        TestGame game = Company.With(Market, 1);
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "leadership", 5), new Seat(Market, "trafficker")));
        Assert.Equal((FindKind.Captive, null), (Of(game, Market).Finds, Of(game, Market).WhyNobody));
        while (Captives.Pens.FreePens(game.Now) > 0) game.Joins(Standing.Captive);
        Assert.Equal("fort-page/search/no-pen", Of(game, Market).WhyNobody?.Key);
    }

    [Fact]
    public void WhatItCannotAskForYetNamesItsUpgrade()
    {
        TestGame game = Company.With(Inn, 4);
        NoticeView notice = Of(game, Inn).Notice;
        Assert.Equal((game.Now.NameOf(Sign), game.Now.NameOf(Races), null), (notice.SkillNeeds, notice.PeopleNeeds, notice.Surely));
        notice = Of(Company.With(Inn, 4, Sign, Races), Inn).Notice;
        Assert.Equal((null, null), (notice.SkillNeeds, notice.PeopleNeeds));
        Assert.Equal(Share.Percent(80), notice.Surely);
    }

    [Fact]
    public void APressAsksAndAnotherNoLonger()
    {
        TestGame game = Company.With(Inn, 4, Sign, Races);
        Key<Skill> cooking = new("cooking");
        Press(notice => notice.Turned(cooking));
        Press(notice => notice.Turned(Gender.Woman));
        Press(notice => notice.TurnedForAll());
        Wish asked = Of(game, Inn).Notice.Now;
        Assert.Equal((cooking, true), (asked.Skill, asked.ForAll));
        Assert.Equal([Gender.Woman], asked.Genders);
        Press(notice => notice.Turned(cooking));
        Press(notice => notice.Turned(Gender.Woman));
        Press(notice => notice.TurnedForAll());
        Assert.Equal(Wish.None, Of(game, Inn).Notice.Now);

        void Press(Func<NoticeView, Wish> press) => game.Must(new SetWish(Inn, press(Of(game, Inn).Notice)));
    }

    [Fact]
    public void APeopleWithoutABlueprintSaysWhyItCannotBeAskedFor()
    {
        TestGame game = Company.With(Inn, 4, Races);
        PeopleChoice elf = Of(game, Inn).Notice.Peoples.Single(one => one.People.Name == "elf");
        Assert.Equal("factions/no-blueprint-of-people", elf.WhyNot?.Key);
        game.Do(change => change.GiveFirst(new("elven-woods"), new(FirstKind.PeopleBlueprint)));
        Assert.Null(Of(game, Inn).Notice.Peoples.Single(one => one.People == elf.People).WhyNot);
    }

    [Fact]
    public void ItShowsWhomItFoundItselfAndStillLiesCovered()
    {
        TestGame game = Company.With(Inn, 4);
        game.Do(change =>
        {
            change.AddCovered(new(FindKind.Recruit, Star.Of(2)), new(change.Now.NameOf(Inn), WeWereThere: false) { Building = Inn });
            change.AddCovered(new(FindKind.Recruit, Star.Of(3)), new(Line.Of("test/from"), WeWereThere: true));
        });
        SearchView search = Of(game, Inn);
        Assert.Equal((Star.Of(2), 2), (Assert.Single(search.Found).Star, search.ToFortune));
    }

    private static SearchView Of(TestGame game, Key<BuildingKind> building) => game.Now.InsideView(building, game.Now.FortPageView(coming: null), coming: null).Search!;
}
