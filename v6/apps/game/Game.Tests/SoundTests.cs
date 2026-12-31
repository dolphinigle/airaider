using Misfits.Game.Sound;
using Xunit;

namespace Misfits.Game.Tests;

public sealed class SoundTests
{
    [Fact]
    public void NoRecordingIsHeardTwiceRunning()
    {
        var row = new SoundRow("hit", ["a", "b", "c"], "effects", [80, 100], [90, 110], Loop: false, Tune: false, Licences: []);
        var book = new SoundBook([row], new Random(1));
        var takes = Enumerable.Range(0, 200).Select(_ => book.Draw(row)).ToList();
        Assert.DoesNotContain(takes.Zip(takes.Skip(1)), pair => pair.First.File == pair.Second.File);
        Assert.Equal(3, takes.Select(t => t.File).Distinct().Count());
        Assert.All(takes, t => Assert.InRange(t.Volume, 0.8f, 1f));
        Assert.All(takes, t => Assert.InRange(t.Pitch, 0.9f, 1.1f));
    }

    [Fact]
    public void TheSameSoundWithinAnInstantIsHeardOnce()
    {
        var crowd = new Crowd();
        Assert.True(crowd.MayBegin("hit", 1, now: 5, Nobody));
        Assert.False(crowd.MayBegin("hit", 1, now: 5.02, Nobody));
        Assert.True(crowd.MayBegin("other", 1, now: 5.02, Nobody));
        Assert.True(crowd.MayBegin("hit", 1, now: 5.04, Nobody));
    }

    [Fact]
    public void InACrowdTheQuietestGivesWay()
    {
        var crowd = new Crowd();
        for (var i = 0; i < Crowd.Most; i++)
            crowd.Began(i, $"sound {i}", i == 7 ? 0.2f : 0.5f);
        var stopped = new List<long>();
        Assert.False(crowd.MayBegin("a whisper", 0.1f, now: 1, stopped.Add));
        Assert.Empty(stopped);
        Assert.True(crowd.MayBegin("a bomb", 1, now: 1, stopped.Add));
        Assert.Equal([7], stopped);
        crowd.Forget(id => id < 10);
        Assert.True(crowd.MayBegin("a whisper", 0.1f, now: 2, Nobody));
    }

    [Fact]
    public void AtHomeEveryPieceOfTheSeasonComesBeforeOneComesAgain()
    {
        var plan = Plan(Piece("a") with { Home = ["spring"] }, Piece("b") with { Home = ["spring"] }, Piece("c") with { Home = ["spring"] }, Piece("d") with { Home = ["winter"] });
        var heard = Enumerable.Range(0, 30).Select(_ => plan.NextAtHome("spring")!.Key).ToList();
        Assert.All(heard.Chunk(3), round => Assert.Equal(["a", "b", "c"], round.Order()));
        Assert.DoesNotContain(heard.Zip(heard.Skip(1)), pair => pair.First == pair.Second);
    }

    [Fact]
    public void AWinTakesTheLandsCuesInTurnAndAnyonesWhereALandHasNone()
    {
        var plan = Plan(Piece("a") with { Victory = ["caves"] }, Piece("b") with { Victory = ["caves"] }, Piece("c") with { Victory = ["anywhere"] });
        Assert.NotEqual(plan.OfVictory("caves"), plan.OfVictory("caves"));
        Assert.Equal("c", plan.OfVictory("ruins")!.Key);
    }

    [Fact]
    public void RaidersWithoutMusicOfTheirOwnGetAnybodys()
    {
        var plan = Plan(Piece("a") with { Raid = ["bandits"] }, Piece("b") with { Raid = ["anybody"] });
        Assert.Equal("a", plan.OfRaid("bandits")!.Key);
        Assert.Equal("b", plan.OfRaid("gargoyles")!.Key);
    }

    private static void Nobody(long id) => Assert.Fail($"{id} was stopped");

    private static Recording Piece(string key) => new(key, key, "", 0, "", "", "", "");

    private static MusicPlan Plan(params Recording[] pieces) => new(pieces, new Random(2));
}
