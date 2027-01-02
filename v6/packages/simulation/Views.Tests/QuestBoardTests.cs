using Misfits.Core;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The quest board: what stands on a notice is what the quest has.</summary>
public sealed class QuestBoardTests
{
    [Fact]
    public void EveryQuestOfTheWeekHasItsNotice()
    {
        TestGame game = FullFort.New();
        QuestBoardView board = game.Now.QuestBoardView();
        Assert.NotEmpty(board.Notices);
        Assert.Equal(game.Now.Board().Select(quest => quest.Id), board.Notices.Select(notice => notice.Id));
        Assert.All(board.Notices, notice =>
        {
            Quest quest = game.Now.Quest(notice.Id)!;
            Assert.Equal(quest.Rooms.Count, notice.Stops.Count);
            Assert.InRange(notice.Skulls, 1, 5);
            Assert.InRange(notice.WeeksLeft, 1, 9);
            Assert.Equal(quest.Origin == Origin.AtHome, notice.Point is null);
            // Its fights, its checks and the treasure, each once.
            Assert.Equal(quest.Rooms.OfType<CheckRoom>().Select(check => check.Skill), notice.Stops.OfType<StopOnNotice.Check>().Select(check => check.Skill));
            Assert.All(notice.Stops.OfType<StopOnNotice.Check>(), check => Assert.True(check.Prize is null != check.Hazard is null));
            Assert.Equal(quest.Rooms.OfType<FightRoom>().Aggregate(Amount.Zero, (sum, fight) => sum + fight.Gold) + quest.Rooms.OfType<TreasureRoom>().Aggregate(Amount.Zero, (sum, room) => sum + room.Gold), notice.Gold);
        });
    }

    [Fact]
    public void TheOneWhoseSquadIsSentSaysSo()
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), new("melee"), new("ranged"), new("magic"));
        QuestBoardView board = game.Now.QuestBoardView();
        QuestNotice sent = Assert.Single(board.Notices, notice => notice.Squad.Count > 0);
        Assert.Equal(board.Sent, sent.Id);
        Assert.Equal(game.Now.PlanNow().Squad.Select(goer => goer.Unit), sent.Squad);
        Assert.True(sent.IsSent);

        game.Must(new TakeFromSquad(sent.Squad[0]));
        Assert.False(game.Now.QuestBoardView().Notices.Single(notice => notice.Id == sent.Id).IsSent);
    }

    [Fact]
    public void TheMenuWarnsWhileNobodyGoes()
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), new("melee"), new("ranged"), new("magic"));
        Assert.Null(Why());
        game.Must(new CallBackSquad());
        Assert.Equal("board/not-sent", Why());
        EndOfWeekView ends = game.Now.EndOfWeek(null);
        Assert.Null(ends.Quest);
        game.Must(ends.Waits!);
        Assert.Equal((null, true), (Why(), game.Now.EndOfWeek(null) is { Quest.IsSent: true, Waits: null }));
        game.Must(new TakeFromSquad(game.Now.PlanNow().Squad[0].Unit));
        Assert.Equal("board/needs-people", Why());
        game.Must(new ClearSquad());
        Assert.Equal("board/none-picked", Why());

        string? Why() => game.Now.FortPageView(null).Menus.Single(menu => menu.To == Goes.Quests).Warns?.Why.Key;
    }

    [Fact]
    public void AnybodyOfTheSquadCanBeTheOneWhoShouts()
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), new("melee"), new("ranged"), new("magic"));
        Seq<Id<Units.Unit>> squad = game.Now.PlanNow().Squad.Select(goer => goer.Unit).ToSeq();
        Assert.Equal(squad, Enumerable.Range(0, squad.Count).Select(number => Shouter.Of(game.Now, number)!.By));
        Assert.Equal(game.Now.ShoutsOf(squad[1]), Shouter.Of(game.Now, squad.Count + 1)!.Moments);
        game.Must(new ClearSquad());
        Assert.Null(Shouter.Of(game.Now, 0));
    }

    [Fact]
    public void TheSquadsSheetSaysWhoTriesWhatAndWhatTheyCanTake()
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), new("melee"), new("ranged"), new("magic"));
        SquadSheet sheet = game.Now.SquadSheet()!;
        Assert.Null(sheet.Lacks);
        Assert.Equal(game.Now.PlanNow().Squad.Select(goer => goer.Unit), sheet.Seats.Select(seat => seat.Who!.Unit));
        // Every check of the way is somebody's, and only one's.
        Assert.Equal(sheet.Notice.Stops.Index().Where(stop => stop.Item is StopOnNotice.Check).Select(stop => stop.Index), sheet.Seats.SelectMany(seat => seat.Who!.Checks).Select(check => check.Stop).Order());
        Assert.All(sheet.Seats, seat => Assert.Contains(seat.Items, item => item.IsForAll));
        Assert.All(sheet.Seats.SelectMany(seat => seat.Items), item =>
        {
            Assert.NotEmpty(item.Price);
            Assert.True(item.Beats is not null || item.About.Count > 0, $"Nobody is told what {item.Item} does.");
        });

        SquadSeat first = sheet.Seats[0];
        ItemChoice choice = first.Items.First(item => item.Does is not null);
        game.Must(choice.Does!);
        ItemChoice carried = game.Now.SquadSheet()!.Seats[0].Items.Single(item => item.Item == choice.Item);
        Assert.Equal((1, null, null), (carried.CarriedBy, carried.Does, carried.WhyNot));
        Assert.Equal(choice.Item, game.Now.SquadSheet()!.Seats[0].Who!.Item);

        game.Must(new TakeFromSquad(first.Who!.Unit));
        Assert.Equal(SquadLacks.People, game.Now.SquadSheet()!.Lacks);
        Assert.Null(game.Now.SquadSheet()!.Seats[^1].Who);
        game.Must(new PickQuest(null));
        Assert.Null(game.Now.SquadSheet());
    }
}
