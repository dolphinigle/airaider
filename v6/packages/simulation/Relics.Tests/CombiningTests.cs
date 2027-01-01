using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Relics.Tests;

public sealed class CombiningTests
{
    private readonly TestGame _game = RelicGame.New();

    [Fact]
    public void TwoBecomeOneWithTheBestOfBoth()
    {
        _game.BuyCombinator();
        Id<Relic> one = _game.Has(3, 200, ("lore", 2)), other = _game.Has(2, 500, ("lore", 1), ("hp", 2));
        _game.Must(new PutOnCombinator(one));
        Assert.Equal("relics/lies-there-already", _game.Refused(new PutOnCombinator(one)));
        _game.Must(new PutOnCombinator(other));
        Assert.Equal("relics/combinator-full", _game.Refused(new PutOnCombinator(_game.Has(1, 10, ("lore", 1)))));
        RelicsCombined combined = Assert.Single(_game.Do(RelicsModule.Combine).OfType<RelicsCombined>());
        Relic made = _game.Now.Relic(combined.New);
        Assert.True(made.IsOpened);
        Assert.True(_game.Now.Holds([new OwnsRelic { Star = Star.Of(3) }], Cast.Nobody));
        Assert.False(_game.Now.Holds([new OwnsRelic { Star = Star.Of(4) }], Cast.Nobody));
        Assert.False(_game.Now.Holds([new OwnsRelic { Value = 5 }], Cast.Nobody));
        Assert.Equal(Star.Of(3), made.Star);
        Assert.InRange(made.Value, Amount.Of(200), Amount.Of(500));
        Assert.Subset(new HashSet<OwnEffect> { new(new("lore"), Star.Of(2)), new(new("hp"), Star.Of(2)) }, made.Effects.ToHashSet());
        Assert.NotEmpty(made.Effects);
        Assert.DoesNotContain(_game.Now.Relics(), relic => relic.Id == one || relic.Id == other);
        Assert.Empty(_game.Now.OnCombinator());
    }

    [Fact]
    public void OneAloneWaitsAndOneThatIsGivenAwayLeaves()
    {
        _game.BuyCombinator();
        Id<Relic> relic = _game.Has(3, 200, ("lore", 2));
        _game.Must(new PutOnCombinator(relic));
        Assert.Empty(_game.Do(RelicsModule.Combine));
        Id<Unit> merc = _game.Joins(Standing.Merc);
        _game.Must(new GiveRelic(relic, merc));
        Assert.Empty(_game.Now.OnCombinator());
        Assert.Equal("relics/somebody-has-it", _game.Refused(new PutOnCombinator(relic)));
        Assert.Equal("relics/not-on-combinator", _game.Refused(new TakeOffCombinator(relic)));
    }

    [Fact]
    public void ItHasToBeBought() => Assert.Equal("relics/no-combinator", _game.Refused(new PutOnCombinator(_game.Has(3, 200, ("lore", 2)))));
}
