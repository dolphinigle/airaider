using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Modules;
using Misfits.NewGame;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The pages of a new company: what they show, and that whatever they offer is what happens.</summary>
public sealed class NewCompanyTests
{
    private static readonly TestGame Before = new(GameModules.All());
    private static readonly Key<Skill> Melee = new("melee"), Nature = new("nature"), Alchemy = new("alchemy");

    private readonly TestGame _game = Before.Again(7);

    public NewCompanyTests() => _game.Must(new NewCompany(YoungCompany.OneGoal));

    private NewCompanyView View => _game.Now.NewCompanyView();
    private MakingView Shop => _game.Now.MakingView();

    private SkillForSale Skill(Key<Skill> skill) => Shop.Skills.Single(one => one.Skill == skill);
    private TraitForSale Trait(string trait) => Shop.Traits.Single(one => one.Mark.Key == trait);

    [Fact]
    public void ThreeCardsSayHowHardItIs()
    {
        Assert.Equal([("easy", 50_000, 2, false), ("normal", 75_000, 1, false), ("hard", 100_000, 0, true)], View.Difficulties.Select(card => (card.Key.Name, (int)card.Uses.Parts, (int)(card.Manpower.Hundredths / 100), card.IsPicked)));
    }

    [Fact]
    public void TheMapShowsWhereTheFortWillStandAndWhatTheLandBrings()
    {
        Seq<HomeSpot> spots = _game.Now.HomeSpots();
        Assert.True(spots.Count > 200, $"only {spots.Count} places");
        foreach (HomeSpot spot in spots)
        {
            _game.Must(new PickHome(spot.Place));
            SettlingView home = View.Home;
            Assert.Equal((spot.Place, spot.Point), (home.Place, home.Point));
            Assert.Equal(home.Kind.Name == "plains" ? [] : [Feel.Bad, Feel.Good], home.Gives.Select(fact => fact.Feel).Order().Reverse().ToArray());
        }
        // Every kind of land can be had.
        Assert.Equal(_game.Now.Defs<LandKind>().Count, spots.Select(spot => _game.Now.Def(_game.Now.Def(_game.Now.Def(spot.Place).Land!.Value).Kind).Key).Distinct().Count());
    }

    [Fact]
    public void TheStoryIsAboutTheirCompany()
    {
        _game.Must(new NameCompany("The Salt Crows"));
        Assert.Equal("The Salt Crows", ((Word)Assert.Single(_game.Now.OpeningStory().Says.With).Said).Text);
    }

    [Fact]
    public void AHundredPatternsAndAHundredEmblemsFitOnTheirSheets()
    {
        const int OnASheet = 21;
        foreach (Seq<FlagSheet> sheets in new[] { _game.Now.PatternSheets(), _game.Now.EmblemSheets() })
        {
            Assert.Equal(100, sheets.Sum(sheet => sheet.Parts.Count));
            Assert.All(sheets, sheet => Assert.InRange(sheet.Parts.Count, 1, OnASheet));
        }
    }

    [Fact]
    public void AStepTakesWhatItSays()
    {
        _game.Must(new TakeYourself(IsMade: true));
        for (int round = 0; round < 3; round++)
            foreach (Func<StepForSale> offers in new Func<StepForSale>[] { () => Skill(Melee).Steps[2 + round], () => Shop.Attributes[round].Steps[3], () => Skill(Nature).Steps[2], () => Skill(Melee).Steps[0] })
            {
                (int points, StepForSale offered) = (Shop.Points, offers());
                _game.Must(offered.Does);
                Assert.Equal(points - offered.Takes, Shop.Points);
            }
        Assert.Null(Skill(Melee).Has);
        Assert.Equal(Star.Of(3), Skill(Alchemy).Steps[1].Star);
        Assert.Equal(Star.Lowest, Skill(Nature).Steps[0].Star);
        Assert.All(Shop.Skills, skill => Assert.Single(skill.Steps, step => step.IsNow));
        Assert.All(Shop.Attributes, attribute => Assert.Single(attribute.Steps, step => step.IsNow));
    }

    [Fact]
    public void WhatCantBePaidIsTooDearAndWhatGivesBackNeverIs()
    {
        _game.Must(new TakeYourself(IsMade: true));
        _game.Must(Skill(Melee).Steps[^1].Does);
        Assert.Equal(4, Shop.Points);
        Assert.True(Shop.Attributes[0].Steps.Single(step => step.Points == Amount.Of(12)).IsTooDear);
        Assert.False(Shop.Attributes[0].Steps.Single(step => step.Points == Amount.Of(11)).IsTooDear);
        Assert.Equal("new-game/not-enough", Trait("strong").WhyNot!.Key);
        Assert.Null(Trait("weak").WhyNot);
    }

    [Fact]
    public void ATraitTakesThePlaceOfItsOppositeAndASecondPressTakesItAway()
    {
        _game.Must(new TakeYourself(IsMade: true));
        _game.Must(Trait("weak").Press);
        Assert.Equal(11, Trait("strong").Takes);
        int points = Shop.Points;
        _game.Must(Trait("strong").Press);
        Assert.Equal((points - 11, true, false), (Shop.Points, Trait("strong").IsPicked, Trait("weak").IsPicked));
        _game.Must(Trait("strong").Press);
        Assert.Equal((40, false), (Shop.Points, Trait("strong").IsPicked));

        foreach (string one in new[] { "brave", "calm", "humble" }) _game.Must(Trait(one).Press);
        Assert.Equal("new-game/too-many-traits", Trait("kind").WhyNot!.Key);
        Assert.Null(Trait("craven").WhyNot);
    }

    /// <summary>Of everything that is free, one is picked, and each press picks what it names.</summary>
    [Fact]
    public void WhatCanBeSaidOfThemIsPickedByAPress()
    {
        foreach (bool isMade in new[] { false, true })
        {
            _game.Must(new TakeYourself(isMade));
            if (isMade) _game.Must(Skill(Melee).Steps[4].Does);
            Func<FlavorView, Seq<FreeChoice>>[] kinds = [free => free.Looks, free => free.Archetypes, free => free.Backgrounds, free => free.Orientations, free => free.Bodies, .. isMade ? [free => free.Styles, free => free.Moves] : Array.Empty<Func<FlavorView, Seq<FreeChoice>>>()];
            foreach (Func<FlavorView, Seq<FreeChoice>> of in kinds)
            {
                Seq<FreeChoice> all = of(_game.Now.FlavorView());
                Assert.Single(all, one => one.IsPicked);
                FreeChoice other = all.First(one => !one.IsPicked);
                _game.Must(other.Does);
                Assert.Equal(other.Key, of(_game.Now.FlavorView()).Single(one => one.IsPicked).Key);
            }
            if (!isMade) Assert.Empty(_game.Now.FlavorView().Styles);
        }
    }

    [Fact]
    public void TheirTitleIsTheScenariosUntilTheyWriteOne()
    {
        Assert.IsType<Phrase>(View.You.Title);
        _game.Must(new DescribeYourself(Flavor.None with { Texts = ImmutableSortedDictionary<Key<OwnText>, string>.Empty.Add(new("title"), "Queen") }));
        Assert.Equal(new Word("Queen"), View.You.Title);
    }

    [Fact]
    public void TheFortHasTheLandAndTheFlagThatWereChosen()
    {
        _game.Must(new DealFlag());
        (string land, FlagView flag) = (View.Home.Kind.Name, View.Flag);
        _game.Must(new Begin());
        Assert.Equal((land, flag), (_game.Now.FortView().Land, _game.Now.FortView().Flag));
    }

    [Fact]
    public void EveryPeopleSaysWhatItBrings()
    {
        Seq<PeopleToBe> peoples = _game.Now.PeoplesToBe();
        Assert.Equal(9, peoples.Count);
        foreach (PeopleToBe people in peoples)
        {
            Assert.Equal(_game.Now.Def(people.Key).Bonuses.Count, people.Does.Count);
            Assert.All(people.Does, does => Assert.NotNull(does.Number));
        }
    }

    [Fact]
    public void SixteenDyesStandInTheirOrder()
    {
        Seq<FlagDye> dyes = _game.Now.FlagDyes();
        Assert.Equal((16, "white", "black"), (dyes.Count, dyes[0].Key.Name, dyes[^1].Key.Name));
    }

    /// <summary>Nine kingdoms, each with its own faction; whoever settles in one is told the same of it as the map says.</summary>
    [Fact]
    public void TheMapNamesEveryKingdom()
    {
        Seq<CountryOnMap> countries = _game.Now.CountriesOnMap();
        Assert.Equal(9, countries.Select(country => country.Faction).Distinct().Count());
        Assert.Contains(countries, country => country.Faction == View.Home.Faction && country.Name == View.Home.Country);
    }
}
