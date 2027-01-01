using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Work;
using Xunit;

namespace Misfits.Factions.Tests;

/// <summary>Where the fort stands: Factions.md rules 1 to 3a.</summary>
public sealed class HomeTests
{
    private readonly TestGame _game = Company.New(new Key<BuildingKind>("mine"), Company.Farm);

    [Fact]
    public void NeitherInACityNorAtSea()
    {
        Assert.Equal(12, _game.Now.Defs<Land>().Count(land => land.IsCity));
        Assert.Equal(12, _game.Now.Defs<Place>().Count(place => place.Land is null));
        Assert.Equal("factions/no-land-there", _game.Now.CantSettle(new("skull-island"))?.Why.Key);
        Assert.Equal("factions/in-a-city", _game.Now.CantSettle(In(land => land.IsCity))?.Why.Key);
        Settle(new("the-robbers-woods"));
        Assert.Equal((new Key<Land>("spider-woods"), new Key<Country>("elven-woods")), (_game.Now.HomeLand()!.Key, _game.Now.HomeLand()!.Country));
        Assert.True(_game.Now.Holds([new LandIs(new("forest")), new CountryIs(new("elven-woods"))], Cast.Nobody));
        Assert.False(_game.Now.Holds([new LandIs(new("desert"))], Cast.Nobody));
    }

    [Fact]
    public void TheLandGivesToOneBuildingAndTakesFromAnother()
    {
        (long mine, long farm) = (MadeIn("mine"), MadeIn("farm"));
        Settle(In(land => land.Kind.Name == "wasteland" && !land.IsCity));
        Assert.Equal((mine + 10_000, farm - 10_000), (MadeIn("mine"), MadeIn("farm")));
    }

    [Fact]
    public void PlainsDoNeither()
    {
        long farm = MadeIn("farm");
        Settle(In(land => land.Kind.Name == "plains" && !land.IsCity));
        Assert.Equal(farm, MadeIn("farm"));
    }

    [Fact]
    public void TheWeatherIsTheSameWhenItIsLoadedAndFitsTheSeason()
    {
        Assert.Null(_game.Now.WeatherAtHome());
        Settle(In(land => land.Kind.Name == "taiga" && !land.IsCity));
        int clear = 0;
        for (int week = 0; week < 200; week++)
        {
            Key<Weather>? weather = _game.Now.WeatherAtHome();
            if (week % 20 == 0) _game.SaveAndLoad();
            Assert.Equal(weather, _game.Now.WeatherAtHome());
            if (weather is null) clear++;
            else
            {
                Assert.Contains(weather.Value, _game.Now.Def(new Key<LandKind>("taiga")).Weathers[_game.Now.SeasonOf(_game.Now.Week()).Key]);
                if (weather.Value.Name is "snowfall" or "blizzard") Assert.Equal("winter", _game.Now.SeasonOf(_game.Now.Week()).Key.Name);
            }
            _game.NextWeek();
        }
        Assert.InRange(clear, 75, 125);
    }

    private void Settle(Key<Place> place) => _game.Do(change => change.SettleAt(place));

    private Key<Place> In(Func<Land, bool> such) => _game.Now.Defs<Place>().First(place => place.Land is { } land && such(_game.Now.Def(land))).Key;

    private long MadeIn(string building) => _game.Now.Raise(WorkModule.GoodsMade, new Key<BuildingKind>(building), Share.All).Total.Parts;
}
