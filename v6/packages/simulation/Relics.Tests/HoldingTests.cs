using Misfits.Core;
using Misfits.Items;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Relics.Tests;

public sealed class HoldingTests
{
    private readonly TestGame _game = RelicGame.New();

    [Theory]
    [InlineData(1, 150)]
    [InlineData(3, 180)]
    public void WhatItGivesGrowsWithTheRelicRoom(int tier, int hundredthsOfALevel)
    {
        TestGame game = RelicGame.New(tier);
        Id<Unit> cook = game.JoinsWith(Standing.Merc, ("cooking", 3));
        Id<Relic> relic = game.Has(3, 10, ("cooking", 3));
        Seq<Bonus> before = game.Now.WorkingLevel(cook, new("cooking")).Why;
        game.Must(new GiveRelic(relic, cook));
        Assert.Equal(hundredthsOfALevel, Assert.Single(game.Now.WorkingLevel(cook, new("cooking")).Why.Except(before)).Plus);
    }

    /// <summary>It has no jobs, and still there is work in it: teaching, which any merc or thrall may do.</summary>
    [Fact]
    public void WhatIsForTheTrainingHallServesWhoeverMayTeach()
    {
        Id<Unit> merc = _game.Joins(Standing.Merc), thrall = _game.Joins(Standing.Thrall), captive = _game.Joins(Standing.Captive);
        Relic relic = _game.Now.Relic(_game.Has(3, 10, ("training-ground", 3)));
        Assert.Equal([true, true, false], new[] { merc, thrall, captive }.Select(unit => _game.Now.Serves(relic.Effects[0], unit)));
    }

    [Fact]
    public void WhoIsOnTheRunGetsNothing()
    {
        Id<Unit> thrall = _game.Joins(Standing.Thrall);
        _game.Do(change => change.SetDuty(thrall, new(DutyKind.Escaped)));
        Assert.Equal("work/on-the-run", _game.Refused(new GiveRelic(_game.Has(3, 10, ("cooking", 3)), thrall)));
        Item potion = new(new("healing-potion"), Star.Of(3));
        _game.Hurt(thrall, 2);
        _game.Do(change => change.GiveItem(potion));
        Assert.Equal("work/on-the-run", _game.Refused(new UseItem(potion, new AtUnit(thrall, Wound: _game.Now.WoundsOf(thrall)[0].Id))));
    }

    [Fact]
    public void WhatDoesNotServeThemDoesNothing()
    {
        Id<Unit> thrall = _game.JoinsWith(Standing.Thrall, ("cooking", 3)), fighter = _game.JoinsWith(Standing.Merc, ("melee", 3)), cook = _game.JoinsWith(Standing.Merc, ("cooking", 3));
        Relic relic = _game.Now.Relic(_game.Has(4, 900, ("damage", 3), ("cooking", 2), ("prodigy-fighter", 4)));
        Assert.Equal([false, true, false], Serving(thrall));
        Assert.True(Serving(fighter)[0]);
        Assert.False(Serving(fighter)[2]);
        Assert.Equal((4, 18), (_game.Now.GainOf(relic, thrall), _game.Now.GainOf(relic, cook)));
        Assert.Equal(["SkillLevel"], _game.Now.NetChange(relic, thrall).Select(row => row.Stat));

        bool[] Serving(Id<Unit> unit) => [.. relic.Effects.Select(effect => _game.Now.Serves(effect, unit))];
    }

    [Fact]
    public void AnotherOneInPlaceOfItShowsOnlyWhatChanges()
    {
        Id<Unit> cook = _game.JoinsWith(Standing.Merc, ("cooking", 3));
        _game.Must(new GiveRelic(_game.Has(3, 400, ("cooking", 2), ("hp", 3)), cook));
        Seq<Difference> changes = _game.Now.NetChange(_game.Now.Relic(_game.Has(3, 400, ("cooking", 3), ("hp", 3))), cook);
        Difference better = Assert.Single(changes);
        Assert.Equal("cooking", better.Of);
        Assert.Equal(50, better.Plus);
    }

    [Fact]
    public void EverybodyCarriesOneAndItStaysInTheFortWhenTheyGo()
    {
        Id<Unit> one = _game.Joins(Standing.Merc), other = _game.Joins(Standing.Merc);
        Id<Relic> first = _game.Has(3, 10, ("cooking", 3)), second = _game.Has(3, 10, ("lore", 3));
        _game.Must(new GiveRelic(first, one));
        Assert.Equal([new RelicTakenOff(first, one), new RelicGiven(second, null, one)], _game.Must(new GiveRelic(second, one)));
        Assert.Null(_game.Now.Relic(first).Holder);
        Assert.Equal([new RelicGiven(second, one, other)], _game.Must(new GiveRelic(second, other)));
        Assert.Null(_game.Now.RelicOf(one));
        Assert.Equal("relics/has-it-already", _game.Refused(new GiveRelic(second, other)));
        _game.Do(change => change.Leave(other, Departure.Dismissed));
        Assert.Null(_game.Now.Relic(second).Holder);
        Assert.Equal("relics/nobody-has-it", _game.Refused(new TakeOffRelic(second)));
    }

    [Fact]
    public void ACaptiveCarriesNoneAndWithoutARelicRoomNobodyIsGivenOne()
    {
        Id<Relic> relic = _game.Has(3, 10, ("cooking", 3));
        Assert.Equal("relics/not-for-them", _game.Refused(new GiveRelic(relic, _game.Joins(Standing.Captive))));
        TestGame bare = Company.New();
        Assert.Equal("relics/not-open", bare.Refused(new GiveRelic(bare.Has(3, 10, ("cooking", 3)), bare.Joins(Standing.Merc))));
    }

    [Fact]
    public void ItSellsForHalfAlsoFromWhoeverCarriesIt()
    {
        Id<Unit> one = _game.Joins(Standing.Merc);
        Id<Relic> relic = _game.Has(3, 400, ("cooking", 3));
        _game.Must(new GiveRelic(relic, one));
        Assert.Equal(Amount.Of(455), _game.Now.PriceOf(_game.Now.Relic(relic)));
        Amount before = _game.Now.Held(Holdings.Gold);
        Assert.Equal(Amount.Of(228), Assert.Single(_game.Must(new SellRelic(relic)).OfType<RelicSold>()).Gold);
        Assert.Equal(before + Amount.Of(228), _game.Now.Held(Holdings.Gold));
        Assert.Null(_game.Now.RelicOf(one));
        Assert.Empty(_game.Now.Relics());
    }

    [Fact]
    public void EveryEffectHasANameAndEveryoneCanBeOfferedAnything()
    {
        Id<Unit> merc = _game.Joins(Standing.Merc);
        foreach (RelicEffect effect in _game.Now.Defs<RelicEffect>())
        {
            Assert.NotNull(_game.Now.NameOfEffect(effect.Key));
            Id<Relic> relic = _game.Has(3, 900, (effect.Key.Name, 3));
            _game.Must(new GiveRelic(relic, merc));
            Assert.All(_game.Now.SkillsOf(merc).Keys, skill => Assert.True(_game.Now.WorkingLevel(merc, skill).Total > Amount.Zero));
            Assert.NotEmpty(_game.Now.Choices(relic));
        }
    }
}
