using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Needs.Tests.NeedGame;
using static Misfits.TestCompany.Company;

namespace Misfits.Needs.Tests;

public sealed class AccessTests
{
    private static readonly GoodFor MercsFruit = new(Standing.Merc, Fruit), MercsVegetables = new(Standing.Merc, Vegetables);

    private readonly TestGame _game = Company.With(MessHall, 2, FruitBasket);
    private readonly Id<Unit> _ann, _bea;

    public AccessTests()
    {
        _ann = _game.JoinsPlain(Standing.Merc, "lore", 1);
        _bea = _game.JoinsPlain(Standing.Merc, "lore", 1);
    }

    [Fact]
    public void TheLastGoodOfABasicNeedStays()
    {
        _game.Must(new SetServing(MercsFruit, ServedTo.Nobody));
        Assert.False(_game.Now.Gets(_ann, Fruit));
        Assert.Equal("needs/last-of-basic", _game.Refused(new Tick(_ann, Vegetables, IsOn: false)));
        _game.Must(new Tick(_ann, Fruit, IsOn: true));
        Assert.Equal(new ServingRule(ServedTo.Custom, NewcomersToo: false), _game.Now.RuleFor(MercsFruit));
        _game.Must(new Tick(_ann, Vegetables, IsOn: false));
        Assert.Equal((false, true, true, false), (_game.Now.Gets(_ann, Vegetables), _game.Now.Gets(_ann, Fruit), _game.Now.Gets(_bea, Vegetables), _game.Now.Gets(_bea, Fruit)));
        // Newcomers: vegetables, as before; no fruit.
        Id<Unit> bob = _game.JoinsPlain(Standing.Merc, "lore", 1);
        Assert.Equal((true, false), (_game.Now.Gets(bob, Vegetables), _game.Now.Gets(bob, Fruit)));
    }

    [Fact]
    public void WhatNobodyGetsGoesAsSoonAsThereIsAnother()
    {
        _game.Must(new Tick(_ann, Fruit, IsOn: false));
        _game.Must(new SetServing(MercsVegetables, ServedTo.Nobody));
        Assert.Equal((true, false), (_game.Now.Gets(_ann, Vegetables), _game.Now.Gets(_bea, Vegetables)));
        PageLine line = _game.Now.PageOf(Food)[0];
        Assert.Equal((Vegetables, 1), (line.Item.Good, line.Getting));
        Assert.Equal([_ann], line.Keep);
        _game.Must(new Tick(_ann, Fruit, IsOn: true));
        Assert.False(_game.Now.Gets(_ann, Vegetables));
        _game.Must(new SetServing(MercsVegetables, ServedTo.Everyone));
        Assert.True(_game.Now.Gets(_ann, Vegetables));
    }

    [Fact]
    public void WhenAllTheyWereGivenIsOffTheFirstIsGivenAllTheSame()
    {
        _game.Must(new Tick(_ann, Vegetables, IsOn: false));
        _game.Must(new Switch(FruitBasket, IsOn: false));
        Assert.True(_game.Now.Gets(_ann, Vegetables));
        Assert.Equal("needs/not-served", _game.Refused(new Tick(_ann, Fruit, IsOn: false)));
        Assert.Equal("needs/not-served", _game.Refused(new SetServing(MercsFruit, ServedTo.Nobody)));
    }

    [Fact]
    public void AGoodThatIsSwitchedOnAgainReleasesWhoWasHeldAtTheLastOne()
    {
        _game.Must(new Tick(_ann, Fruit, IsOn: true));
        _game.Must(new Switch(FruitBasket, IsOn: false));
        _game.Must(new SetServing(MercsVegetables, ServedTo.Nobody));
        Assert.True(_game.Now.Gets(_ann, Vegetables)); // There is nothing else.
        Assert.Contains(new ToggleSwitched(FruitBasket, IsOn: true), _game.Must(new Switch(FruitBasket, IsOn: true)));
        Assert.Equal((true, false), (_game.Now.Gets(_ann, Fruit), _game.Now.Gets(_ann, Vegetables)));
    }

    [Fact]
    public void OnlyWhereSomeHaveItNewcomersAreAsked()
    {
        Assert.Equal("needs/same-for-all", _game.Refused(new SetNewcomers(MercsFruit, GetIt: false)));
        _game.Must(new SetServing(MercsFruit, ServedTo.Custom));
        Assert.True(_game.Now.RuleFor(MercsFruit).NewcomersToo);
        _game.Must(new SetNewcomers(MercsFruit, GetIt: false));
        Assert.False(_game.Now.Gets(_game.JoinsPlain(Standing.Merc, "lore", 1), Fruit));
        Assert.True(_game.Now.Gets(_ann, Fruit));
    }

    [Fact]
    public void ThrallsHaveNothingTheyMustKeep()
    {
        Id<Unit> dag = _game.JoinsPlain(Standing.Thrall, "lore", 1);
        _game.Stands((ThrallMess, 1));
        foreach (NeedItem item in _game.Now.ItemsFor(new("thrall-food"))) _game.Must(new Tick(dag, item.Good, IsOn: false));
        Assert.Empty(_game.Now.BasketsOf(dag).Single(basket => basket.Need.Key.Name == "thrall-food").Portions);
        Assert.True(_game.Now.Gets(_ann, Vegetables));
        Assert.Equal("needs/has-none", _game.Refused(new Tick(_game.Joins(Standing.Captive), Vegetables, IsOn: false)));
    }

    [Fact]
    public void WhatTheConditionsAsk()
    {
        Assert.True(Holds(new NeedIsServed(Food)));
        Assert.False(Holds(new NeedIsServed(Drink)));
        Assert.True(Holds(new GoodIsUsed(Food, Fruit)));
        Assert.False(Holds(new NeedWasMet(Food)));
        _game.Hold(("vegetables", 9), ("fruit", 9));
        _game.EatAndFeel();
        Assert.True(Holds(new NeedWasMet(Food)));
        Assert.True(Holds(new NeedWasMissed(Drink)));
        Assert.False(Holds(new SomeGoodIsOff(Standing.Merc)));
        _game.Must(new SetServing(MercsFruit, ServedTo.Nobody));
        Assert.True(Holds(new GoodIsOff(Food, Fruit)));
        Assert.True(Holds(new SomeGoodIsOff(Standing.Merc)));
        Assert.False(Holds(new SomeGoodIsOff(Standing.Thrall)));
        Assert.True(Holds(new NeedsServed(Standing.Merc, 1)));
        // The beds are no need that is served.
        Assert.False(Holds(new NeedsServed(Standing.Merc, 2)));
        Assert.False(Holds(new NeedsServed(Standing.Thrall, 1)));
        Assert.False(Holds(new SpiritsAreLow(UnitsModule.A)));
        Assert.False(Holds(new IsRich()));

        bool Holds(Condition condition) => _game.Now.Holds([condition], Cast.Nobody.With(UnitsModule.A, _ann));
    }

    [Theory]
    [InlineData(9, 6, 3, true)] // it carried level 4
    [InlineData(20, 12, 4, false)] // it still carries all they have
    [InlineData(6, 9, 4, false)]
    public void SpiritsCarryLessOnlyWhereALevelIsLost(int before, int now, int carried, bool isLess)
    {
        _game.Knows(_ann, "lore", 4);
        Cast told = Cast.Of(new SpiritsSet(_ann, Amount.Of(before), Amount.Of(now), carried));
        Assert.Equal(isLess, _game.Now.Holds([new SpiritsCarryLess()], told));
        Assert.Equal(now > before, _game.Now.Holds([new SpiritsMoved(Up: true, Amount.Of(3))], told));
        Assert.False(_game.Now.Holds([new SpiritsMoved(now > before, Amount.Of(9))], told));
    }

    [Fact]
    public void WhatIsNewIsForTheNeedsItServes()
    {
        Assert.True(IsFor(Food, MercsFruit));
        Assert.False(IsFor(Drink, MercsFruit));
        Assert.False(IsFor(new("thrall-food"), MercsFruit));

        bool IsFor(Key<Need> need, GoodFor what) => _game.Now.Holds([new GoodWasFor(need)], Cast.Of(new FirstServed(what, _ann)));
    }
}
