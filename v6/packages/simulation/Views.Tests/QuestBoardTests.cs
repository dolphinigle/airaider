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
    public void OnlyThePlannedOneSaysWhoGoesAndWhetherTheyAreReady()
    {
        TestGame game = FullFort.LeavingFor(new("the-captured-fort"), new("melee"), new("ranged"), new("magic"));
        QuestBoardView board = game.Now.QuestBoardView();
        QuestNotice planned = Assert.Single(board.Notices, notice => notice.Squad.Count > 0);
        Assert.Equal(board.Planned, planned.Id);
        Assert.Equal(game.Now.PlanNow().Squad.Select(goer => goer.Unit), planned.Squad);
        Assert.True(planned.IsReady);

        game.Must(new TakeFromSquad(planned.Squad[0]));
        Assert.False(game.Now.QuestBoardView().Notices.Single(notice => notice.Id == planned.Id).IsReady);
    }
}
