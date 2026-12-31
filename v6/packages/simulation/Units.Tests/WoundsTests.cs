using Misfits.Core;
using Misfits.Testing;
using Xunit;
using static Misfits.Units.Tests.UnitGame;

namespace Misfits.Units.Tests;

public sealed class WoundsTests
{
    private static readonly Key<AttributeKind> Strength = new("strength"), Dexterity = new("dexterity");
    private readonly TestGame _game = New();
    private readonly Id<Unit> _unit;

    public WoundsTests() => _unit = _game.Joined(Standing.Merc);

    [Theory] // born with, stars, then
    [InlineData(1_200, 2, 800)]
    [InlineData(700, 2, 500)]
    [InlineData(450, 2, 450)]
    [InlineData(1_200, 1.5, 900)]
    public void AWoundTakesFromItsAttributeButNeverBelowFive(long born, double stars, long now)
    {
        Born(Strength, born);
        Hurt("arm", stars);
        Sum<Amount> strength = _game.Now.AttributeNow(_unit, Strength);
        Assert.Equal(new(now), strength.Total);
        Assert.Contains(strength.Why, why => why.Why.Key.StartsWith("units/injuries/arm/", StringComparison.Ordinal) && why.Plus == -(long)(stars * 200));
    }

    [Fact]
    public void WhatHelpsIsAddedAfterTheWounds()
    {
        Born(Strength, 700);
        Hurt("arm", 2);
        _game.Do(change => change.Put(UnitState.Attacks, _unit, change.Now.AttackOf(_unit) with { Passive = new("strong") }));
        Assert.Equal(new(600), _game.Now.AttributeNow(_unit, Strength).Total);
    }

    [Fact]
    public void TwoOfAKindBothCountAndThreeLaySomebodyUp()
    {
        Born(Dexterity, 1_200);
        Hurt("leg", 1);
        Hurt("leg", 1);
        Assert.Equal((new Amount(800), false), (_game.Now.AttributeNow(_unit, Dexterity).Total, _game.Now.IsLaidUp(_unit)));
        Seq<Fact> told = Wound(3);
        Assert.Equal([typeof(Wounded), typeof(LaidUp)], told.Select(fact => fact.GetType()));
        Assert.True(_game.Now.IsLaidUp(_unit));
        Assert.Empty(Wound(5));
        Injury worst = _game.Now.WorstWoundOf(_unit)!;
        Assert.Equal((Star.Of(3), 3), (worst.Star, _game.Now.WoundsOf(_unit).Count));
        Assert.Equal([new Healed(_unit, worst, null)], _game.Do(change => change.Heal(worst.Id, null)));
        Assert.False(_game.Now.IsLaidUp(_unit));
        Assert.Equal(_game.Now.WoundsOf(_unit)[0], _game.Now.WorstWoundOf(_unit)); // both 1★: the older one
    }

    [Theory]
    [InlineData(1, 20)]
    [InlineData(2, 74)]
    [InlineData(5, 3_939)]
    public void AWoundHasItsFee(int stars, int gold) => Assert.Equal(Amount.Of(gold), _game.Now.FeeOf(Star.Of(stars)));

    [Fact]
    public void EveryPartOfTheBodyIsHurtAsOften()
    {
        Dictionary<string, int> kinds = [];
        _game.Do(change =>
        {
            for (int one = 0; one < 1_000; one++)
            {
                Injury wound = change.Wound(change.Dice("test", one), _unit, Star.Of(2))!;
                kinds[wound.Kind.Name] = kinds.GetValueOrDefault(wound.Kind.Name) + 1;
                Assert.InRange(wound.Name, 1, InjuryKind.NamesPerStar);
                change.Heal(wound.Id, null);
            }
        });
        Assert.Equal(5, kinds.Count);
        Assert.All(kinds.Values, often => Assert.InRange(often, 150, 250));
    }

    [Fact]
    public void WoundsStayWithWhoRetiresAndGoWithWhoIsGone()
    {
        Id<Unit> other = _game.Joined(Standing.Merc);
        Hurt("arm", 2);
        _game.Do(change => change.Wound(change.Dice("test"), other, Star.Of(1)));
        _game.Do(change =>
        {
            change.SetCarried(_unit, 3, 3);
            change.SetLeaving(_unit, Departure.Retired);
        });
        _game.Do(UnitsModule.LeaversGo);
        Assert.Single(_game.Now.WoundsOf(_unit));
        _game.Do(change => change.Leave(other, Departure.Sold));
        Assert.Empty(_game.Now.WoundsOf(other));
        _game.Do(change => change.Leave(_unit, Departure.ContactCut));
        Assert.Empty(_game.Now.WoundsOf(_unit));
    }

    private void Born(Key<AttributeKind> attribute, long hundredths) => _game.Do(change =>
    {
        Unit who = change.Now.Unit(_unit);
        change.Put(UnitState.Units, _unit, who with { People = new("southerner"), Traits = [], Attributes = who.Attributes.SetItem(attribute, new(hundredths)) });
        change.Put(UnitState.Attacks, _unit, change.Now.AttackOf(_unit) with { Passive = null });
    });

    private void Hurt(string kind, double stars) => _game.Do(change =>
    {
        Id<Injury> id = change.NewId<Injury>();
        change.Put(UnitState.Injuries, id, new(id, _unit, new(kind), new((int)(stars * 2)), 1, 1));
    });

    private Seq<Fact> Wound(int stars) => _game.Do(change => change.Wound(change.Dice("test"), _unit, Star.Of(stars)));
}
