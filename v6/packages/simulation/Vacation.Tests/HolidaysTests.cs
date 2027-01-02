using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Stock;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Vacation.Tests;

public sealed class HolidaysTests
{
    private static readonly Key<BuildingKind> Room = new("holiday-room");
    private static readonly Key<UpgradeKind> Welcome = new("holiday-room/thralls-welcome");
    private static readonly Role<Id<Unit>> A = new("A");

    [Fact]
    public void IdleIsWhoeverHasNothingToDo()
    {
        TestGame game = WithRoom(tier: 2);
        Id<Unit> ann = game.Joins(Standing.Merc), captive = game.Joins(Standing.Captive);
        Assert.Equal((true, false), (game.Now.IsIdle(ann), game.Now.IsIdle(captive)));
        game.Must(new GiveJob(ann, Laborer));
        Assert.Equal((false, "vacation/not-idle"), (game.Now.IsIdle(ann), game.Refused(new GiveVacation(ann, 1))));
        game.Must(new TakeOffJob(ann));
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnLoan)));
        Assert.False(game.Now.IsIdle(ann));
    }

    [Fact]
    public void WhoeverIsIdleLongestGoesFirst()
    {
        TestGame game = WithRoom(tier: 4);
        BuyWelcome(game);
        Id<Unit> ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc), cid = game.Joins(Standing.Thrall), dag = game.Joins(Standing.Thrall);
        game.Must(new GiveJob(ann, Laborer));
        foreach (Id<Unit> unit in new[] { bob, dag }) game.Do(change => change.SetDuty(unit, new(DutyKind.OnLoan)));
        End(); // week 1: Cid
        game.Must(new TakeOffJob(ann));
        End(); // week 2: Ann, who has been here longer than Bob
        game.Do(change => change.EndDuty(bob));
        game.Do(change => change.EndDuty(dag));
        Assert.Equal([new(cid, 1), new(dag, 1), new(ann, 2), new(bob, 3)], game.Now.OnVacation());
        Assert.Equal((2, 1, 0), (game.Now.IdleWeeks(cid), game.Now.IdleWeeks(ann), game.Now.IdleWeeks(bob)));

        void End()
        {
            game.Do(VacationModule.CountIdle);
            game.NextWeek();
        }
    }

    [Fact]
    public void AMercWaitsRatherThanTakeHalf()
    {
        TestGame game = WithRoom(tier: 3);
        BuyWelcome(game);
        Id<Unit> cid = game.Joins(Standing.Thrall), ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc);
        Assert.Equal([new(cid, 1), new(ann, 2)], game.Now.OnVacation());
        Assert.Equal("vacation/place-full", game.Refused(new GiveVacation(bob, 1)));
        Id<Unit> dag = game.Joins(Standing.Thrall);
        Assert.Equal([new(cid, 1), new(dag, 1), new(ann, 2)], game.Now.OnVacation());
        game.Must(new GiveVacation(bob, 1) { InPlaceOf = cid }); // both go
        Assert.Equal([new(bob, 1), new(ann, 2)], game.Now.OnVacation());
        game.Must(new GiveVacation(dag, 2) { InPlaceOf = ann });
        Assert.Equal([new(bob, 1), new(cid, 2), new(dag, 2)], game.Now.OnVacation());
    }

    [Fact]
    public void ThrallsGoOnlyWhereTheyAreWelcome()
    {
        TestGame game = WithRoom(tier: 3);
        Id<Unit> cid = game.Joins(Standing.Thrall);
        Assert.Empty(game.Now.OnVacation());
        Assert.Equal("vacation/no-thralls", game.Refused(new GiveVacation(cid, 1)));
        BuyWelcome(game);
        Assert.True(game.Now.IsOnVacation(cid));
        Assert.Equal("vacation/no-such-place", game.Refused(new GiveVacation(cid, 3)));
        Assert.Equal("vacation/is-there-already", game.Refused(new GiveVacation(cid, 1)));
    }

    [Fact]
    public void TheOthersStayWhereTheyWereSeen()
    {
        TestGame game = WithRoom(tier: 3);
        Id<Unit> ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc), cid = game.Joins(Standing.Merc);
        Assert.Equal("vacation/not-their-place", game.Refused(new GiveVacation(cid, 1) { InPlaceOf = bob }));
        game.Must(new GiveVacation(cid, 1) { InPlaceOf = ann });
        Assert.Equal([new(cid, 1), new(bob, 2)], game.Now.OnVacation()); // Ann came first, and still Bob keeps the second
    }

    [Fact]
    public void APlaceWaitsUntilItIsGivenAway()
    {
        TestGame game = WithRoom(tier: 3);
        Id<Unit> dan = game.Joins(Standing.Merc), ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc);
        End();
        game.Must(new GiveJob(ann, Laborer));
        Assert.Equal([new(dan, 1), new(bob, 2)], game.Now.OnVacation());
        game.Must(new TakeOffJob(ann));
        Assert.Equal([new(dan, 1), new(ann, 2)], game.Now.OnVacation()); // it was still Ann's

        game.Must(new GiveJob(ann, Laborer));
        Assert.Equal("vacation/is-there-already", game.Refused(new GiveVacation(bob, 2)));
        End();
        game.Must(new TakeOffJob(ann));
        Assert.Equal([new(dan, 1), new(bob, 2)], game.Now.OnVacation()); // a week later it is Bob's

        void End()
        {
            game.Do(VacationModule.CountIdle);
            game.NextWeek();
        }
    }

    /// <summary>Needs, wages and learning of one week go by the same guests: who leaves meanwhile keeps their place empty.</summary>
    [Fact]
    public void WhileTheWeekEndsNobodyMovesUp()
    {
        TestGame game = WithRoom(tier: 2);
        Id<Unit> ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc);
        game.Do(VacationModule.CountIdle);
        game.Do(change => change.Leave(ann, Departure.Hungry));
        Assert.Equal((Share.All, true), (game.Now.UseShare(bob), game.Now.CanLearn(bob)));
        game.NextWeek();
        Assert.Equal([new(bob, 1)], game.Now.OnVacation());
    }

    [Fact]
    public void TheyUseATenthAndLearnNothing()
    {
        TestGame game = WithRoom(tier: 2);
        Id<Unit> ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc);
        Assert.Equal((Share.Percent(10), Share.All), (game.Now.UseShare(ann), game.Now.UseShare(bob)));
        Assert.Equal((false, true), (game.Now.CanLearn(ann), game.Now.CanLearn(bob)));
        Assert.True(game.Now.Holds([new OnVacation(A)], Cast.Nobody.With(A, ann)));
        Assert.False(game.Now.Holds([new OnVacation(A)], Cast.Nobody.With(A, bob)));
        game.Must(new GiveJob(ann, Laborer));
        Assert.Equal((Share.All, true), (game.Now.UseShare(ann), game.Now.CanLearn(ann)));
    }

    /// <summary>The first tier has none yet, and each after it one more (D-1103 point 4699). Nothing spares whoever is idle without a place.</summary>
    [Fact]
    public void EachTierFromTheSecondHasOnePlaceMore()
    {
        Assert.Equal([0, 1, 2, 3, 4, 5], Enumerable.Range(1, 6).Select(tier => WithRoom(tier).Now.VacationPlaces()));
        TestGame game = WithRoom(tier: 1);
        Id<Unit> ann = game.Joins(Standing.Merc);
        Assert.Equal((0, Share.All, "vacation/no-such-place"), (game.Now.OnVacation().Count, game.Now.UseShare(ann), game.Refused(new GiveVacation(ann, 1))));
    }

    [Fact]
    public void EachWeekOfItIsTold()
    {
        TestGame game = WithRoom(tier: 2);
        Id<Unit> ann = game.Joins(Standing.Merc);
        Assert.Equal([new WasOnVacation(ann, 1)], game.Do(VacationModule.CountIdle));
        game.NextWeek();
        game.SaveAndLoad();
        Assert.Equal([new WasOnVacation(ann, 2)], game.Do(VacationModule.CountIdle));
        game.Do(change => change.Leave(ann, Departure.Dismissed));
        Assert.Empty(game.Do(VacationModule.CountIdle));
    }

    [Fact]
    public void WithoutTheRoomNobodyIsOnVacation()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc);
        Assert.Equal((0, Share.All, "vacation/no-such-place"), (game.Now.OnVacation().Count, game.Now.UseShare(ann), game.Refused(new GiveVacation(ann, 1))));
    }

    private static void BuyWelcome(TestGame game)
    {
        Cost cost = game.Now.Def(Welcome).CostOf(1);
        game.Do(change =>
        {
            foreach (Price price in cost.Pays) change.SetHeld(price.What, price.HowMuch);
        });
        game.Must(new BuyUpgrade(Welcome));
    }

    private static TestGame WithRoom(int tier)
    {
        TestGame game = New();
        game.Do(change => change.Place(Room, tier, change.Now.Openable()[^1]));
        return game;
    }
}
