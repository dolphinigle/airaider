using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>Who stands in which room, and what is on the fort's page.</summary>
public sealed class FortTests
{
    [Fact]
    public void NobodyStandsTwiceAndNoRoomIsTooFull()
    {
        TestGame game = FullFort.New();
        Seq<RoomView> rooms = game.Now.FortView().Rooms;
        ResidentView[] all = [.. rooms.SelectMany(room => room.People)];
        Assert.Equal(all.Length, all.Select(one => one.Unit).Distinct().Count());
        Assert.All(rooms, room => Assert.True(room.People.Count(one => one.Behind is null) <= Life.PlacesInARoom));
        Assert.All(all, one => Assert.False(game.Now.IsAway(one.Unit) && game.Now.WhyAway(one.Unit) != DutyKind.OnLoan));
        Assert.True(all.Length > 30, $"only {all.Length} are seen");
    }

    [Fact]
    public void TheSameWeekShowsTheSamePeople()
    {
        TestGame game = FullFort.New(), other = FullFort.New();
        Assert.Equal(game.Now.FortView(), other.Now.FortView());
    }

    [Fact]
    public void WhoWorksStandsAtTheirWorkAndWhoHasNothingToDoGuardsTheGate()
    {
        TestGame game = New(Kitchen);
        Id<Unit> ann = game.Joins(Standing.Merc, "cooking"), bob = game.Joins(Standing.Merc), tom = game.Joins(Standing.Thrall);
        game.Must(new GiveJob(ann, Cook));
        Assert.Equal((Kitchen, Doing.Works), Seen(ann));
        Assert.Equal((new("gate"), Doing.Waits), Seen(bob));
        Assert.Equal((Prison, Doing.Rests), Seen(tom));
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnQuest)));
        Assert.DoesNotContain(game.Now.FortView().Rooms, room => room.People.Any(one => one.Unit == ann));

        (Key<BuildingKind>, Doing) Seen(Id<Unit> unit)
        {
            RoomView room = game.Now.FortView().Rooms.First(room => room.People.Any(one => one.Unit == unit));
            return (room.Building!.Value, room.People.First(one => one.Unit == unit).Doing);
        }
    }

    [Fact]
    public void AMenuSaysWhatOpensIt()
    {
        TestGame game = New();
        Assert.NotNull(Lock(Goes.Market));
        Assert.Null(Lock(Goes.Quests)); // every company begins with a War Room
        Assert.DoesNotContain(game.Now.FortPageView(coming: null).Menus, menu => menu.To == Goes.WarRoom); // the Quests page leads there (D-1103 point 4752)
        Assert.Null(Lock(Goes.Build));
        game.Do(change => change.Build(new("market")));
        Assert.Null(Lock(Goes.Market));

        Line? Lock(Goes to) => game.Now.FortPageView(coming: null).Menus.First(menu => menu.To == to).Opens;
    }

    [Fact]
    public void TheBarHasOnlyWhatTheCompanyHas()
    {
        TestGame game = New();
        TopBarView empty = game.Now.FortPageView(coming: null).Bar;
        Assert.Equal((null, null, null), (empty.Morale, empty.Terror, empty.Hold));
        game.Joins(Standing.Merc);
        Id<Unit> tom = game.Joins(Standing.Thrall);
        game.Hurt(tom, 1);
        TopBarView bar = game.Now.FortPageView(coming: null).Bar;
        Assert.True(bar is { Morale: not null, Terror: not null, Hold: not null });
        Assert.Equal(1, bar.Injured);
    }

    [Fact]
    public void TheBarShowsHowFarTheNextRewardIs()
    {
        TestGame game = New();
        game.Hold(("prestige", 12.5));
        Assert.Equal((1, 3, new RewardView(Share.Percent(50), Share.Percent(50))), Bar(coming: null)); // from 10 to 15
        Assert.Equal(new RewardView(Share.Percent(50), Share.None), Bar(game.Now.Forecast()).Next); // the Gate gives 10 and nobody more

        (int Tier, int Grace, RewardView Next) Bar(Forecast? coming) => game.Now.FortPageView(coming).Bar is var bar ? (bar.Tier, bar.Prestige.Grace, bar.Prestige.Next!) : default;
    }
}
