using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Relics.Tests.RelicGame;

namespace Misfits.Relics.Tests;

public sealed class MakingTests
{
    private const int Many = 3000;

    private readonly TestGame _game = RelicGame.New();

    [Theory]
    [InlineData(10, 1)]
    [InlineData(22, 1)]
    [InlineData(400, 3)]
    [InlineData(8792, 5)]
    [InlineData(99999, 5)]
    public void TheValueOpensKinds(int value, int stars) => Assert.Equal(stars, _game.Now.ValueStarOf(Amount.Of(value)));

    [Fact]
    public void WhatARelicDoesIsOpenedByItsValueAndNeverTwiceTheSame()
    {
        Relic[] made = Make(3, 400);
        Assert.All(made, relic =>
        {
            Assert.All(relic.Effects, own => Assert.True(_game.Now.Def(own.Effect).OpensAt <= 3));
            Assert.Equal(relic.Effects.Count, relic.Effects.Select(own => own.Effect).Distinct().Count());
            Assert.All(relic.Effects, own => Assert.True(own.Star <= Star.Of(4)));
        });
        Assert.Contains(made.SelectMany(relic => relic.Effects), own => own.Effect.Name == "damage");
        // 35, 50 and 15 of a hundred have one, two and three.
        Assert.InRange(made.Count(relic => relic.Effects.Count == 1), Many * 0.31, Many * 0.39);
        Assert.InRange(made.Count(relic => relic.Effects.Count == 3), Many * 0.12, Many * 0.18);
        // One in a hundred is stronger than its relic.
        OwnEffect[] all = [.. made.SelectMany(relic => relic.Effects)];
        Assert.InRange(all.Count(own => own.Star > Star.Of(3)), all.Length * 0.004, all.Length * 0.018);
        // Each star comes as often as its rarity out of a chest of three stars, beside the other four.
        int[] odds = [.. Star.All.Where(star => star <= Star.Of(3)).Select(star => _game.Now.RarityOf(new OwnEffect(all[0].Effect, star)).Odds[Star.Of(3)])];
        for (int one = 0; one < odds.Length; one++)
            Assert.Equal(odds[one] / (double)odds.Sum(), all.Count(own => own.Star == Star.All[one]) / (double)all.Length, 0.03);
    }

    [Fact]
    public void AllBuildingsTogetherComeAsOftenAsSixteenSkills()
    {
        OwnEffect[] all = [.. Make(3, 200).SelectMany(relic => relic.Effects)];
        double buildings = all.Count(own => _game.Now.Def(own.Effect).OpensAt == 2);
        Assert.InRange(buildings / all.Length, 0.39, 0.47); // 16 of 37.
    }

    [Fact]
    public void ItIsAThingOfItsStrongestEffect()
    {
        Assert.Equal(("doctor", 2), ThingOf(_game.Has(2.5, 200, ("doctor", 2.5), ("smithy", 1))));
        Assert.Equal(("cooking", 2), ThingOf(_game.Has(1, 10, ("cooking", 1))));
        // As strong, but a building comes more seldom.
        Assert.Equal(("smithy", 3), ThingOf(_game.Has(3, 200, ("cooking", 3), ("smithy", 3))));

        (string, int) ThingOf(Id<Relic> relic) => _game.Now.Def(_game.Now.Relic(relic).Thing) is var thing ? (thing.Effect.Name, thing.Star) : default;
    }

    [Fact]
    public void ItIsCoveredUntilSomebodyOpensIt()
    {
        Id<Relic> relic = default;
        Assert.Empty(_game.Do(change => relic = change.MakeRelic(change.Dice("test"), Star.Of(3), Amount.Of(400), From)).OfType<RelicGained>());
        Assert.Empty(_game.Now.Relics());
        Assert.Equal("relics/no-such-relic", _game.Refused(new SellRelic(relic)));
        Assert.Equal([new RelicGained(relic)], _game.Do(change => change.OpenRelic(relic)).OfType<RelicGained>());
        _game.SaveAndLoad();
        Assert.Equal(relic, Assert.Single(_game.Now.Relics()).Id);
    }

    [Fact]
    public void HowRareAnEffectIsGoesByItsHalfStars()
    {
        Assert.Equal("common", _game.Now.RarityOf(new OwnEffect(new("cooking"), Star.Of(1))).Key.Name);
        Assert.Equal("rare", _game.Now.RarityOf(new OwnEffect(new("cooking"), Star.Of(3))).Key.Name);
    }

    private Relic[] Make(int star, int value)
    {
        Relic[] made = new Relic[Many];
        _game.Do(change =>
        {
            Dice dice = change.Dice("test");
            for (int one = 0; one < Many; one++) made[one] = change.Now.Relic(change.MakeRelic(dice, Star.Of(star), Amount.Of(value), From));
        });
        return made;
    }
}
