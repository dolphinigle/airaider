using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Factions.Tests.Meeting;

namespace Misfits.Factions.Tests;

/// <summary>Who speaks for a faction: Factions.md rule 21.</summary>
public sealed class EnvoyTests
{
    private readonly TestGame _game = Met();

    [Fact]
    public void EachFactionKeepsItsEnvoy()
    {
        Key<Envoy>[] first = All();
        for (int week = 0; week < 3; week++) _game.AWeekOfTheirs();
        Assert.Equal(first, All());

        Key<Envoy>[] All() => [.. _game.Now.Defs<Faction>().Select(faction => _game.Now.EnvoyOf(faction.Key).Key)];
    }

    [Fact]
    public void AnotherOneCostsAPointOfFavourAndIsNeverTheSame()
    {
        _game.Likes(Elves, 20.5);
        Key<Envoy> was = _game.Now.EnvoyOf(Elves).Key;
        HashSet<Key<Envoy>> seen = [was];
        for (int times = 0; times < 20; times++)
        {
            _game.Must(new DismissEnvoy(Elves));
            Envoy now = _game.Now.EnvoyOf(Elves);
            Assert.NotEqual(was, now.Key);
            Assert.Equal(Elves, now.Faction);
            seen.Add(was = now.Key);
        }
        Assert.True(seen.Count > 4);
        // Half a point is left: it would fall below nothing.
        Assert.Equal("stock/short-of", _game.Refused(new DismissEnvoy(Elves)));
    }

    [Fact]
    public void WhereNobodyComesNobodyIsSentAway()
    {
        TestGame game = TestCompany.Company.New();
        Assert.Equal("factions/nobody-comes", game.Refused(new DismissEnvoy(Elves)));
    }
}
