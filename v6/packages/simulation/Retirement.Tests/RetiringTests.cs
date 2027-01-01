using Misfits.Calendar;
using Misfits.Core;
using Misfits.Relations;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Retirement.Tests;

public sealed class RetiringTests
{
    [Fact]
    public void OnlyAMercOfSixteenWeeksMayRetire()
    {
        TestGame game = PostGame.New();
        game.WaitUntil(3);
        Id<Unit> captive = game.Joins(Standing.Captive), you = game.Veteran();
        game.Becomes(you, who => who with { IsAvatar = true });
        game.WaitUntil(10);
        Assert.Equal("retirement/only-mercs", game.Refused(new Retire(captive)));
        game.Do(change => change.ChangeStanding(captive, Standing.Merc));
        Assert.Equal((0, "retirement/too-early", "units/is-you"), (game.Now.WeeksAsMerc(captive), game.Refused(new Retire(captive)), game.Refused(new Retire(you))));
        game.WaitUntil(25);
        Assert.Equal("retirement/too-early", game.Refused(new Retire(captive)));
        game.WaitUntil(26);
        Assert.Null(game.Refused(new Retire(captive)));
    }

    [Fact]
    public void NobodyRetiresWhileTheyWorkForSomebodyElse()
    {
        TestGame game = PostGame.New(1);
        Id<Unit> ann = game.Veteran();
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnLoan, change.Now.Week())));
        Assert.Equal("retirement/on-loan", game.Refused(new Retire(ann)));
    }

    [Fact]
    public void WithoutAMailRoomNobodyRetires()
    {
        TestGame game = Company.New();
        Id<Unit> ann = game.Veteran();
        Assert.Equal("retirement/no-building", game.Refused(new Retire(ann)));
        Assert.DoesNotContain(game.Now.Choices(ann), choice => choice.Command is Retire);
    }

    [Fact]
    public void TheyLeaveAtTheEndOfTheWeekAndOneAlone()
    {
        TestGame game = PostGame.New();
        Id<Unit> ann = game.Veteran(), bob = game.Veteran();
        game.Must(new Retire(ann));
        Assert.Equal((Standing.Merc, "units/leaves-already", "retirement/one-a-week"), (game.Now.Unit(ann).Standing, game.Refused(new Retire(ann)), game.Refused(new Retire(bob))));
        game.Must(new Stay(ann));
        Assert.Null(game.Refused(new Retire(bob)));
        game.Must(new Retire(ann));
        int beds = game.Now.FreeBeds(Standing.Merc);
        game.EndAWeek();
        Assert.Equal((Standing.Retired, Departure.Retired, beds + 1), (game.Now.Unit(ann).Standing, game.Now.Unit(ann).LeftBy, game.Now.FreeBeds(Standing.Merc)));
        Assert.Equal([ann], game.Now.Retired());
        Assert.Equal((false, true), (game.Now.IsHere(ann), game.Now.Holds([new SomebodyRetired()], Cast.Nobody)));
        Key<NewHome> home = game.Now.EpilogueOf(ann)!.Home;
        Assert.True(game.Now.Holds([new RetiredLivesIn(home)], Cast.Nobody));
        Assert.False(game.Now.Holds([new RetiredLivesIn(game.Now.Defs<NewHome>().First(other => other.Key != home).Key)], Cast.Nobody));
    }

    /// <summary>Hunger comes before the farewell: no paper tells of a life that nobody began.</summary>
    [Fact]
    public void WhoLeavesForAnotherReasonHasNotRetired()
    {
        TestGame game = PostGame.New();
        Id<Unit> ann = game.Veteran();
        game.Must(new Retire(ann));
        Assert.Equal(ann, game.Now.NewsOfRetirement(game.Now.Week() + 1).Leaver?.Unit);
        game.Do(change => change.Leave(ann, Departure.Hungry));
        Assert.Null(game.Now.NewsOfRetirement(game.Now.Week() + 1).Leaver);
    }

    [Fact]
    public void WhenTheMailRoomIsFullSomebodyMustGoForGood()
    {
        TestGame game = PostGame.New();
        for (int number = 0; number < 10; number++) game.Retires(game.Veteran());
        Id<Unit> first = game.Now.Retired()[^1], last = game.Now.Retired()[0], late = game.Veteran();
        Assert.Equal((10, 0, "retirement/full"), (game.Now.MostRetired(), game.Now.RoomForRetired(), game.Refused(new Retire(late))));
        // Whoever is coming back needs no place, and once it is given away they can't be told to stay there.
        game.Must(new Rehire(last));
        Assert.Equal("retirement/is-coming", game.Refused(new CutContact(last)));
        game.Must(new Retire(late));
        Assert.Equal("retirement/place-given-away", game.Refused(new CallOff(last)));
        game.Must(new Stay(late));
        game.Must(new CallOff(last));

        Assert.Equal([new UnitLeft(first, Standing.Retired, Departure.ContactCut)], game.Must(new CutContact(first)).OfType<UnitLeft>());
        Assert.Equal((Standing.Gone, 9), (game.Now.Unit(first).Standing, game.Now.Retired().Count));
        Assert.NotNull(game.Now.EpilogueOf(first)); // an old paper still shows it
        Assert.Equal("retirement/not-retired", game.Refused(new Rehire(first)));
        Assert.Null(game.Refused(new Retire(late)));
    }

    [Fact]
    public void TheRoomGrowsWithTheTier() => Assert.Equal([10, 20, 30, 100], Enumerable.Range(1, 4).Select(tier => PostGame.New(tier).Now.MostRetired()));

    [Fact]
    public void WhoeverIsClosestSpeaksOfThem()
    {
        TestGame game = PostGame.New();
        Id<Unit> ann = game.Veteran(), enemy = game.Joins(Standing.Merc), comrade = game.Joins(Standing.Thrall), friend = game.Joins(Standing.Merc), wife = game.Joins(Standing.Merc);
        foreach (Id<Unit> other in new[] { enemy, comrade, friend, wife }) game.Think(ann, other, 0);
        game.Are(ann, enemy, new() { Status = Status.SwornEnemies });
        Assert.Null(Says());
        game.Think(ann, comrade, 60);
        Assert.Equal((comrade, "retire/comrade-retired"), Says());
        game.Are(ann, friend, new() { Status = Status.BestFriends });
        Assert.Equal((friend, "retire/closest-retired"), Says());
        game.Are(ann, wife, new() { Status = Status.Friends, Romance = new(RomanceStage.Married, 0) });
        Assert.Equal((wife, "retire/closest-retired"), Says());
        // She leaves too, so another speaks.
        game.Must(new Retire(ann));
        game.Must(new Dismiss(wife));
        game.EndAWeek();
        Assert.Equal(friend, game.Now.NewsOfRetirement(2).Leaver!.Remark!.By);

        (Id<Unit>, string)? Says()
        {
            game.Must(new Retire(ann));
            Remark? remark = game.Now.NewsOfRetirement(2).Leaver!.Remark;
            game.Must(new Stay(ann));
            return remark is null ? null : (remark.By, remark.Moment.Name);
        }
    }
}
