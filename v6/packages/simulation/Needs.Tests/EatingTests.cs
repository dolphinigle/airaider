using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.Needs.Tests.NeedGame;
using static Misfits.TestCompany.Company;

namespace Misfits.Needs.Tests;

public sealed class EatingTests
{
    [Fact]
    public void BeforeThereAreBuildingsEverybodyHasRations()
    {
        TestGame game = Company.New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 1), dag = game.JoinsPlain(Standing.Thrall, "lore", 1);
        game.Hold(("vegetables", 5), ("water", 5), ("wood", 5), ("flax", 5));
        Seq<Fact> told = game.EatAndFeel();
        // The thrall takes 24.6 / 19 of vegetables, water, wood and flax, though nobody keeps them in line.
        Assert.Equal((Much(2.71), Much(2.71), Much(2.71), Much(3.71)), (game.Held("vegetables"), game.Held("water"), game.Held("wood"), game.Held("flax")));
        Assert.Equal([new("clothing")], told.OfType<NeedMissed>().Where(missed => missed.Unit == ann).Select(missed => missed.Need));
        Assert.Equal((Much(-0.95), Amount.Zero), (game.Points(ann), game.Points(dag)));
        Assert.DoesNotContain(told, fact => fact is FirstServed);
    }

    [Fact]
    public void TooLittleIsSharedOut()
    {
        TestGame game = Company.New();
        game.Stands((MessHall, 1));
        Id<Unit>[] five = game.Plain(Standing.Merc, 5, 1);
        game.Hold(("vegetables", 3));
        Seq<Fact> told = game.EatAndFeel();
        Assert.Contains(new NeedShort(Vegetables, Share.Percent(60)), told);
        Assert.Equal(Amount.Zero, game.Held("vegetables"));
        Assert.All(five, unit => Assert.Equal(Much(1.14), Assert.Single(game.Now.NeedsMet(unit).Single(need => need.Need == Food).Points).Amount));
        BookPage book = game.Now.ThisWeek(Holdings.Of(Vegetables));
        Assert.Equal((Much(3), Much(5)), (book.Used, book.Wanted));
    }

    /// <summary>Each need's part is rounded by itself, of what there is and of what is wanted. Neither may overtake the other.</summary>
    [Fact]
    public void ThreeNeedsOfOneGoodShareWhatIsShort()
    {
        Key<Good> wine = new("wine");
        Need[] needs = [.. Company.New().Now.Defs<Need>().Take(3)];
        int[] takes = [108_200, 8_200, 129_474];
        for (int held = 200; held < 246; held++)
        {
            TestGame game = Company.New();
            game.Hold(("wine", held / 100.0));
            game.Do(change => Eating.TakeGood(change, new(wine, Much(2.46), Share.Percent(held * 100 / 246), [.. needs.Zip(takes, (need, much) => new WantedFor(need, 1, new(much)))])));
            BookPage book = game.Now.ThisWeek(Holdings.Of(wine));
            Assert.Equal((Much(held / 100.0), Much(2.46)), (book.Used, book.Wanted));
        }
    }

    [Fact]
    public void WhatIsWantedIsRoundedOnceForAll()
    {
        TestGame game = Company.New();
        game.Plain(Standing.Thrall, 10, 1);
        game.Hold(("flax", 100));
        game.EatAndFeel();
        Assert.Equal(Much(100 - 12.95), game.Held("flax")); // 10 x 1.29474
    }

    [Fact]
    public void LessIsTakenWithThriftAndOnAnEasierGameAndThePointsStay()
    {
        TestGame game = Company.With(new Giving("ByDifficulty", ForEverybody(percent: -25)));
        game.Stands((MessHall, 1));
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 1);
        game.Hold(("vegetables", 5));
        game.EatAndFeel();
        Assert.Equal(Much(4.25), game.Held("vegetables"));
        Assert.Equal(Much(1.90), Assert.Single(game.Now.NeedsMet(ann).Single(need => need.Need == Food).Points).Amount);
    }

    [Fact]
    public void MetFreeCountsEverythingOwnedAndTakesNothing()
    {
        TestGame game = Company.With(MessHall, 2, FruitBasket);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 1);
        game.Must(new Switch(FruitBasket, IsOn: false));
        game.Hold(("vegetables", 1));
        game.Do(change => change.MeetFree(Food, weeks: 1));
        game.EatAndFeel();
        Assert.Equal(2, game.Now.NeedsMet(ann).Single(need => need.Need == Food).Points.Count);
        Assert.Equal(Much(1), game.Held("vegetables"));
        game.NextWeek();
        Assert.False(game.Now.IsFree(Food));
    }

    [Fact]
    public void AMissingExtraIsNothingNew()
    {
        TestGame game = Company.New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 1);
        game.Hold(("vegetables", 1), ("water", 1), ("wood", 1));
        Seq<Fact> told = game.EatAndFeel();
        Assert.DoesNotContain(told, fact => fact is NeedShort);
        game.Hold(("vegetables", 1), ("water", 1), ("wood", 1), ("hides", 1));
        Assert.Contains(new FirstServed(new(Standing.Merc, new("hides")), ann), game.EatAndFeel());
        Assert.Equal((Much(0.95), Amount.Zero), (game.Points(ann), game.Held("hides")));
    }

    [Fact]
    public void OwnComfortsAreGivenOnceTheyAreBought()
    {
        TestGame game = Company.With(Dormitory, 2, new Key<UpgradeKind>("dormitory/own-comforts"));
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 1);
        Comfort own = game.Now.ComfortsOf(ann)[0];
        game.Hold([.. game.Now.ComfortsOf(ann).Select(comfort => (comfort.Good.Name, 5.0))]);
        Assert.Equal([own.Good], game.Now.BasketsOf(ann).Single(basket => basket.Need.Key.Name == "quarters").Portions.Select(portion => portion.Good));
        game.EatAndFeel();
        Assert.Equal(Much(4), game.Held(own.Good.Name));
    }

    [Fact]
    public void WhoBecomesAMercAsTheWeekEndsHasTheirOwnComfortsFromTheNextOn()
    {
        TestGame game = Company.With(Dormitory, 2, new Key<UpgradeKind>("dormitory/own-comforts"));
        Id<Unit> ann = game.Joins(Standing.Captive);
        game.Do(change => change.ChangeStanding(ann, Standing.Merc));
        game.Hold([.. game.Now.ComfortsOf(ann).Select(comfort => (comfort.Good.Name, 5.0))]);
        Assert.Empty(Quarters());
        game.Do(CalendarModule.WeekTurns);
        Assert.Equal([game.Now.ComfortsOf(ann)[0].Good], Quarters());

        IEnumerable<Key<Good>> Quarters() => game.Now.BasketsOf(ann).Where(basket => basket.Need.Key.Name == "quarters").SelectMany(basket => basket.Portions).Select(portion => portion.Good);
    }

    [Fact]
    public void AGoodOfWhichThereIsNothingMakesNobodyHungryWhereThereIsAnother()
    {
        TestGame game = Company.With(MessHall, 2, FruitBasket);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 1);
        game.Hold(("vegetables", 0.3), ("water", 9));
        Assert.DoesNotContain(game.EatAndFeel(), fact => fact is WentHungry);
        // Both there, and too little: 30% and 4%, together 17%.
        game.Hold(("vegetables", 0.3), ("fruit", 0.04));
        Assert.Contains(new WentHungry(ann, Food, 1), game.EatAndFeel());
        game.Hold(("vegetables", 0.3), ("fruit", 0.04));
        game.Must(new Tick(ann, Fruit, IsOn: false));
        Assert.DoesNotContain(game.EatAndFeel(), fact => fact is WentHungry);
    }

    [Fact]
    public void AfterThreeHungryWeeksOneLeaves()
    {
        TestGame game = Company.New();
        Id<Unit>[] two = game.Plain(Standing.Merc, 2, 4);
        Id<Unit> beginner = game.JoinsPlain(Standing.Merc, "lore", 3), dag = game.JoinsPlain(Standing.Thrall, "lore", 1);
        game.Hold(("water", 100));
        Assert.DoesNotContain(game.EatAndFeel(), fact => fact is WarnedOfLeaving);
        Assert.Equal(3, game.EatAndFeel().OfType<WarnedOfLeaving>().Count());
        Seq<Fact> told = game.EatAndFeel();
        Assert.Equal([new LeftHungry(beginner, Food)], told.OfType<LeftHungry>());
        Assert.Equal(new UnitLeft(beginner, Standing.Merc, Departure.Hungry), Assert.Single(told.OfType<UnitLeft>()));
        Assert.Equal(two[0], Assert.Single(game.EatAndFeel().OfType<LeftHungry>()).Unit);
        game.Hold(("vegetables", 100));
        game.EatAndFeel();
        Assert.Empty(game.Now.HungryWeeks(two[1]));
        Assert.True(game.Now.IsHere(dag));
    }

    [Fact]
    public void AFifthIsEnoughToBeFed()
    {
        TestGame game = Company.New();
        game.Plain(Standing.Merc, 5, 1);
        game.Hold(("vegetables", 0.99), ("water", 9));
        Assert.Contains(game.EatAndFeel(), fact => fact is WentHungry);
        game.Hold(("vegetables", 1), ("water", 9));
        Assert.DoesNotContain(game.EatAndFeel(), fact => fact is WentHungry);
    }

    [Theory]
    [InlineData(1, null, 0)]
    [InlineData(5, null, 1)]
    [InlineData(21, null, 3)]
    [InlineData(21, "greedy", 4)]
    [InlineData(21, "temperate", 2)]
    public void WagesGoByTheLevel(int level, string? trait, int gold)
    {
        TestGame game = Company.New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", level, trait is null ? [] : [trait]);
        game.JoinsPlain(Standing.Thrall, "lore", 21);
        Assert.Equal(Amount.Of(gold), game.Now.WageOf(ann));
        game.Hold(("gold", 1));
        Seq<Fact> told = game.Do(NeedsModule.PayWages);
        Assert.Equal(Amount.Of(1 - gold), game.Held("gold"));
        Assert.Equal(gold > 0 ? [new WagesPaid(Amount.Of(gold))] : [], told.OfType<WagesPaid>());
    }
}
