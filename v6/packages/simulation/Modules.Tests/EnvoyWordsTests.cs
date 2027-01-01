using Misfits.Content;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>What an envoy greets us with: Factions.md rule 21a.</summary>
public sealed class EnvoyWordsTests
{
    private static readonly Key<Faction> Orcs = new("orc-horde");
    private readonly TestGame _game = Company.With(new("embassy"), 1);
    private readonly EnvoyWords _words = new(TestGame.Folder, "en");

    [Fact]
    public void TheGreetingGoesByTheirFavourUpAndDown()
    {
        Seq<string> warm = GreetingsAt(85), warmer = GreetingsAt(1_000), cold = GreetingsAt(-3), hostile = GreetingsAt(-10);
        Assert.All([warm, warmer, cold, hostile], lines => Assert.InRange(lines.Count, 50, 200));
        Assert.Equal(4, new[] { warm[0], warmer[0], cold[0], hostile[0] }.Distinct().Count());
        Assert.Equal(warm, GreetingsAt(159));
    }

    [Fact]
    public void NoneIsMissing() => Assert.Empty(EnvoyWordsCheck.Of(new(TestGame.Content, GameModules.All()), TestGame.Folder, "en"));

    private Seq<string> GreetingsAt(int favour)
    {
        _game.Do(change => change.SetHeld(Favour.HoldingOf(Orcs), Amount.Of(favour)));
        return _words.GreetingsOf(_game.Now, Orcs);
    }
}
