using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Needs.Tests.NeedGame;
using static Misfits.TestCompany.Company;

namespace Misfits.Needs.Tests;

public sealed class SpiritsTests
{
    [Fact]
    public void AWholeWeekAddsUp()
    {
        (TestGame game, Id<Unit> ann) = FiveAtTable(Company.New());
        game.Hold(("vegetables", 9), ("fruit", 9), ("water", 9), ("wood", 9));
        game.EatAndFeel();
        // Food 1.90 + 1.90 + 5.50 of the server; drink 1.90, hygiene 1.90; no clothes: 0.95 less.
        Assert.Equal((Much(12.15), 5), (game.Points(ann), game.Now.CarriedLevel(ann)));
        Assert.Equal((Much(4), Much(4), Much(4), Much(4)), (game.Held("vegetables"), game.Held("fruit"), game.Held("water"), game.Held("wood")));
    }

    [Fact]
    public void ALossOfAShareTouchesOnlyWhatIsAboveNothing()
    {
        (TestGame game, Id<Unit> ann) = FiveAtTable(Company.With(new Giving("Morale", ForEverybody(percent: -25))));
        game.Hold(("vegetables", 9), ("fruit", 9), ("water", 9), ("wood", 9));
        game.EatAndFeel();
        Assert.Equal((Much(9.11), 4), (game.Points(ann), game.Now.CarriedLevel(ann)));
        game.Hold(("vegetables", 0), ("fruit", 0), ("water", 0), ("wood", 0));
        game.EatAndFeel();
        Assert.Equal((Much(-5.70), 1), (game.Points(ann), game.Now.CarriedLevel(ann)));
    }

    [Theory]
    [InlineData("optimist", 0.75)] // 5% of the 15 that level 6 needs.
    [InlineData("depressive", -1.50)]
    public void ATraitIsAPartOfWhatTheNextLevelNeeds(string trait, double points)
    {
        TestGame game = Company.New();
        Id<Unit> plain = game.JoinsPlain(Standing.Merc, "lore", 5), other = game.JoinsPlain(Standing.Merc, "lore", 5, trait);
        game.EatAndFeel();
        Assert.Equal(Much(points), game.Points(other) - game.Points(plain));
    }

    [Fact]
    public void AMoodFadesAndEnds()
    {
        TestGame game = Company.New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 5);
        game.Do(change => change.GiveMood(ann, new("got-married")));
        Assert.Equal(new MoodNow(new("got-married"), Much(2), 24), Assert.Single(game.Now.MoodsNow(ann))); // 20% of 12
        for (int week = 0; week < 12; week++) game.Do(CalendarModule.WeekTurns);
        Assert.Equal(Much(1), Assert.Single(game.Now.MoodsNow(ann)).Points);
        for (int week = 0; week < 11; week++) game.Do(CalendarModule.WeekTurns);
        Assert.Equal((Much(1), 1), (game.Now.MoodsNow(ann)[0].Points, game.Now.MoodsNow(ann)[0].WeeksLeft));
        game.EatAndFeel();
        Assert.Empty(game.Now.MoodsNow(ann));
        Assert.Contains(game.Now.SpiritsNow(ann).Why, reason => reason.Why.Key == "needs/moods/got-married/name");
    }

    [Fact]
    public void AMoodTakesThePlaceOfItsKindAndCanBeEnded()
    {
        TestGame game = Company.New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 5);
        game.Do(change =>
        {
            change.GiveMood(ann, new("beside-a-rival"));
            change.GiveMood(ann, new("my-love"), Amount.Of(30));
            change.GiveMood(ann, new("my-love"), Amount.Of(50));
        });
        Assert.Equal([(new Key<MoodKind>("beside-a-rival"), Much(-1)), (new("my-love"), Much(6))], game.Now.MoodsNow(ann).Select(mood => (mood.Kind, mood.Points)));
        game.Do(change => change.EndMood(ann, new("my-love")));
        Assert.Single(game.Now.MoodsNow(ann));
    }

    [Fact]
    public void AMoodIsOverSoonerOrLaterAndNeverWeighsMoreThanAtFirst()
    {
        TestGame game = Company.New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 5);
        Key<MoodKind> wed = new("got-married");
        game.Do(change => change.GiveMood(ann, wed));
        game.Do(change => change.MoveMood(ann, wed, 6));
        Assert.Equal((30, Much(2)), (game.Now.MoodsNow(ann)[0].WeeksLeft, game.Now.MoodsNow(ann)[0].Points));
        game.Do(change => change.MoveMood(ann, wed, -18));
        Assert.Equal((12, Much(1)), (game.Now.MoodsNow(ann)[0].WeeksLeft, game.Now.MoodsNow(ann)[0].Points));
    }

    [Fact]
    public void TerrorIsKeptAsFarAsTheThrallsAreKeptInLine()
    {
        TestGame game = Company.New(Torture);
        game.Stands((ThrallMess, 1), (DisciplineYard, 1), (CaptiveYard, 1));
        Id<Unit> cid = game.JoinsPlain(Standing.Merc, "intimidation", 6);
        game.Must(new GiveJob(cid, Torturer));
        Id<Unit>[] thralls = game.Plain(Standing.Thrall, 4, 6);
        game.Hold([.. game.Now.NeedsOf(Standing.Thrall).SelectMany(need => game.Now.ItemsFor(need.Key)).Select(item => (item.Good.Name, 20.0))]);
        // Control 4 x 3.5 = 14 against 4 x 3.92 = 15.68.
        Assert.Equal((Much(14), Much(15.68), new Share(89286)), (game.Now.Control(), game.Now.Defiance(), game.Now.ControlShare()));
        game.EatAndFeel();
        // Six goods of 3.11.
        Assert.Equal((Much(16.66), 5), (game.Points(thralls[0]), game.Now.CarriedLevel(thralls[0])));
        // Each takes 1.29 of a good, at the same share.
        Assert.Equal(Much(20 - 4 * 24.6 / 19 * 0.89286), game.Held("flax"));
        game.Do(change => change.SetDuty(cid, new(DutyKind.OnQuest)));
        Amount flax = game.Held("flax");
        game.EatAndFeel();
        Assert.Equal((Amount.Zero, 1, flax), (game.Points(thralls[0]), game.Now.CarriedLevel(thralls[0]), game.Held("flax")));
    }

    [Fact]
    public void TheStaffOfTheMercsServesThrallsToo()
    {
        TestGame game = Company.With(MessHall, 2, new Key<UpgradeKind>("mess-hall/seat-server"));
        Id<Unit> server = game.JoinsPlain(Standing.Merc, "cooking", 1);
        game.Must(new GiveJob(server, new(MessHall, "server")));
        Id<Unit> thrall = game.JoinsPlain(Standing.Thrall, "lore", 1);
        game.Hold(("vegetables", 5));
        game.EatAndFeel();
        // One week's work, a tenth more in a second tier, for a merc and 0.79 of one. Nobody keeps the thrall in line, so nothing of it stays.
        Assert.Equal(new Amount(615), game.Now.NeedsMet(server).Single(need => need.Need == Food).Points[^1].Amount);
        Assert.Equal(["needs/staff", "needs/too-little-control"], game.Now.SpiritsNow(thrall).Why.Select(reason => reason.Why.Key));
        Assert.Equal(Amount.Zero, game.Points(thrall));
    }

    [Fact]
    public void WhoeverIsNewWorksAsABeginnerAndWhoeverComesBackAsBefore()
    {
        TestGame game = Company.New();
        game.Do(change => change.Join(change.Make(new(Standing.Merc, Line.Of("test/from"))), Standing.Merc, Arrival.Hired));
        Id<Unit> bob = game.Now.Mercs()[0], ann = game.JoinsPlain(Standing.Merc, "lore", 5);
        Assert.Equal((Amount.Zero, 1), (game.Points(bob), game.Now.CarriedLevel(bob)));
        Seq<Comfort> comforts = game.Now.ComfortsOf(ann);
        Assert.Equal([2, 3, 4], comforts.Select(comfort => comfort.Tier));
        game.Do(change => change.SetLeaving(ann, Departure.Retired));
        game.Do(UnitsModule.LeaversGo);
        game.Do(change => change.Return(ann));
        Assert.Equal((Much(6), 5), (game.Points(ann), game.Now.CarriedLevel(ann))); // 12 less half of it
        Assert.Equal(comforts, game.Now.ComfortsOf(ann));
        game.Do(change => change.Leave(ann, Departure.Dismissed));
        Assert.Empty(game.Now.ComfortsOf(ann));
    }

    [Fact]
    public void WhatIsForeseenIsWrittenDownBesideWhatIsNow()
    {
        TestGame game = Company.New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "lore", 5);
        game.Do(change => change.ForeseeSpirits([(ann, 4)]));
        Assert.Equal((int.MaxValue, 4), (game.Now.CarriedLevel(ann), game.Now.CarriedNextWeek(ann)));
    }

    [Theory]
    [InlineData(-3, 1)]
    [InlineData(2.99, 1)]
    [InlineData(3, 2)]
    [InlineData(18.99, 6)]
    [InlineData(172.99, 20)]
    [InlineData(173, int.MaxValue)]
    public void MoraleCarriesALevel(double points, int level) => Assert.Equal(level, Company.New().Now.LevelCarriedBy(Standing.Merc, Much(points)));

    /// <summary>Four of level 5 and their server, whose skill works at level 4.</summary>
    private static (TestGame, Id<Unit>) FiveAtTable(TestGame game)
    {
        game.Stands((MessHall, 2), (Tavern, 1), (Bathhouse, 1));
        game.Hold([("gold", 1_000_000), ("prestige", 1_000_000), .. game.Now.Defs<Stock.Good>().Select(good => (good.Key.Name, 1_000.0))]);
        game.Must(new BuyUpgrade(FruitBasket));
        game.Must(new BuyUpgrade(new("mess-hall/seat-server")));
        game.Hold([.. game.Now.Defs<Stock.Good>().Select(good => (good.Key.Name, 0.0))]);
        Id<Unit>[] four = game.Plain(Standing.Merc, 4, 5);
        Id<Unit> server = game.JoinsPlain(Standing.Merc, "cooking", 4);
        game.Must(new GiveJob(server, new(MessHall, "server")));
        return (game, four[0]);
    }
}
