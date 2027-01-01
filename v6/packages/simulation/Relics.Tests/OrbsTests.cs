using Misfits.Core;
using Misfits.Items;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Relics.Tests;

public sealed class OrbsTests
{
    private readonly TestGame _game = RelicGame.New();

    [Fact]
    public void ARerollDealsAllAgainAndItBecomesAnotherThing()
    {
        Id<Unit> merc = _game.Joins(Standing.Merc);
        Id<Relic> relic = _game.Has(3, 400, ("cooking", 3), ("lore", 2));
        _game.Must(new GiveRelic(relic, merc));
        Relic before = _game.Now.Relic(relic);
        RelicChanged changed = Assert.Single(_game.Must(Use("reroll-orb", 3, relic)).OfType<RelicChanged>());
        Assert.Equal(before, changed.Before);
        Assert.Equal((before.Star, before.Value, before.Holder, 2), (changed.After.Star, changed.After.Value, changed.After.Holder, changed.After.Effects.Count));
        Assert.NotEqual(before.Effects, changed.After.Effects);
        Assert.Equal(changed.After, _game.Now.RelicOf(merc));
    }

    /// <summary>Also where the same effect comes again, and it does now and then.</summary>
    [Fact]
    public void ARerolledRelicIsNeverTheThingItWas()
    {
        for (int number = 0; number < 300; number++)
        {
            Id<Relic> relic = _game.Has(1, 1, ("cooking", 1));
            Key<RelicThing> before = _game.Now.Relic(relic).Thing;
            _game.Must(Use("reroll-orb", 2, relic));
            Assert.NotEqual(before, _game.Now.Relic(relic).Thing);
        }
    }

    [Fact]
    public void AnExaltAddsOneWhereThereIsAPlaceAndTheThingStays()
    {
        Id<Relic> relic = _game.Has(3, 400, ("cooking", 3), ("lore", 2));
        Relic before = _game.Now.Relic(relic);
        _game.Must(Use("exalt-orb", 3, relic));
        Relic after = _game.Now.Relic(relic);
        Assert.Equal(before.Effects, after.Effects.Take(2));
        Assert.Equal((3, before.Thing), (after.Effects.Count, after.Thing));
        Assert.Equal("relics/no-free-place", _game.Refused(Use("exalt-orb", 3, relic)));
    }

    [Fact]
    public void AnOrbIsTooWeakForAStrongerRelic() => Assert.Equal("relics/orb-too-weak", _game.Refused(Use("reroll-orb", 3, _game.Has(3.5, 400, ("cooking", 3)))));

    [Fact]
    public void AnOrbIsNotForPeopleAndAPotionNotForRelics()
    {
        Item orb = Gets("reroll-orb", 3), potion = Gets("healing-potion", 3);
        Id<Relic> relic = _game.Has(3, 400, ("cooking", 3));
        Assert.Equal("items/not-on-this", _game.Refused(new UseItem(orb, new AtUnit(_game.Joins(Standing.Merc)))));
        Assert.Equal("items/not-on-this", _game.Refused(new UseItem(potion, new AtRelic(relic))));
        Assert.Contains(_game.Now.Choices(orb), choice => choice.Command == new UseItem(orb, new AtRelic(relic)) && choice.Refused is null);
    }

    private UseItem Use(string orb, double star, Id<Relic> relic) => new(Gets(orb, star), new AtRelic(relic));

    private Item Gets(string kind, double star)
    {
        Item item = new(new(kind), Company.Stars(star));
        _game.Do(change => change.GiveItem(item));
        return item;
    }
}
