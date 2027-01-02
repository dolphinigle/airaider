using Misfits.Core;
using Misfits.Factions;
using Misfits.Modules;
using Misfits.Quests;
using Misfits.Testing;
using Xunit;

namespace Misfits.NewGame.Tests;

public sealed class NameAndFlagTests
{
    private readonly TestGame _game = new(GameModules.All());

    public NameAndFlagTests() => _game.Must(new NewCompany(PlayedBefore.Nothing));

    [Fact]
    public void ANameIsCleanedAndNeverEmpty()
    {
        _game.Must(new NameCompany("  The  Iron \n Larks "));
        Assert.Equal("The Iron Larks", _game.Now.CompanyName());
        Assert.Equal("new-game/no-name", _game.Refused(new NameCompany(" <> ")));
        Assert.Equal("units/too-long", _game.Refused(new NameCompany("The Company With Much Too Long A Name")));
    }

    /// <summary>In the company too, whenever the player likes.</summary>
    [Fact]
    public void TheDieAlwaysBringsAnotherNameAndAnotherFlag()
    {
        _game.Must(new Begin());
        HashSet<string> names = [];
        HashSet<Flag> flags = [];
        for (int time = 0; time < 50; time++)
        {
            string was = _game.Now.CompanyName();
            _game.Must(new DealCompanyName());
            Assert.NotEqual(was, _game.Now.CompanyName());
            _game.Must(new DealFlag());
            names.Add(_game.Now.CompanyName());
            flags.Add(_game.Now.CompanyFlag());
        }
        Assert.True(names.Count > 45);
        Assert.All(names, name => Assert.True(name.StartsWith("The ", StringComparison.Ordinal) && name.Length <= 28, name));
        Assert.True(flags.Count > 45);
        Assert.All(flags, flag => Assert.True(Apart(flag.Cloth, flag.Second) >= 38 && Apart(flag.Cloth, flag.EmblemColour) >= 55 && Apart(flag.Second, flag.EmblemColour) >= 34 && flag.Size is >= 80 and <= 115));

        int Apart(Key<FlagColour> one, Key<FlagColour> other) => Math.Abs(_game.Now.Def(one).Brightness - _game.Now.Def(other).Brightness);
    }

    [Fact]
    public void TheFortStandsWhereThePlayerPutIt()
    {
        Place city = _game.Now.Defs<Place>().First(place => place.Land is { } land && _game.Now.Def(land).IsCity), plain = _game.Now.Defs<Place>().Last(place => _game.Now.CantSettle(place.Key) is null);
        Assert.Equal("factions/in-a-city", _game.Refused(new PickHome(city.Key)));
        Assert.Null(_game.Now.HomePlace());
        _game.Must(new PickHome(plain.Key));
        _game.Must(new Begin());
        Assert.Equal(plain.Key, _game.Now.HomePlace()!.Key);
    }
}
