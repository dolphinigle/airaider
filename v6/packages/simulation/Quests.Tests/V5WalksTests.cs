using System.Text.Json;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Quests.Tests;

/// <summary>
/// 250 squads that v5's own code (tools/content/v5/walks.mts) took through a quest. How each fight and each check went is given; what is left of
/// them after it, and with what strength they go into the next fight, must be the same.
/// </summary>
public sealed class V5WalksTests
{
    private sealed record V5(V5Walk[] Walks, V5Star[] Stars);
    private sealed record V5Walk(string Difficulty, int Size, long[] Start, V5Room[] Rooms, string Ended);
    private sealed record V5Room(string Kind, int Gold, long Strength, string? Outcome, long[] CameOut, bool[] Down, string? Hazard, long H, int Prize, bool IsPassed, long[] Most, long[] Hp, int Banked);
    private sealed record V5Star(string Difficulty, int Budget, double Star);

    private static readonly V5 All = JsonSerializer.Deserialize<V5>(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "v5-walks.json")), new JsonSerializerOptions(JsonSerializerDefaults.Web))!;
    private static readonly RoomAt Somewhere = new("r1", null);
    private static readonly Key<Skill> SomeSkill = new("cooking");

    private readonly TestGame _game = Company.New();

    [Fact]
    public void EachRoomLeavesOfThemWhatItDoesInV5()
    {
        Share rest = _game.Now.The<QuestNumbers>().Rest, fight = _game.Now.The<FoeNumbers>().Costs;
        Id<Unit>[] units = [.. Enumerable.Range(0, 3).Select(_ => _game.Joins(Standing.Merc))];
        Quest card = _game.Comes(new("easy"));
        foreach (V5Walk v5 in All.Walks)
        {
            Walk walk = new(card, v5.Start.Select((hp, number) => new Walker(units[number], null, new(hp), 0)).ToSeq(), 0, Share.All, Amount.Zero, []);
            foreach (V5Room room in v5.Rooms)
            {
                walk = room.Kind switch
                {
                    "fight" => Fight(walk, room, rest),
                    "check" => Check(walk, room, fight),
                    _ => walk with { Gold = walk.Gold + Amount.Of(room.Gold), End = WalkEnd.Won },
                };
                Assert.All(walk.Squad.Zip(room.Hp), both => Assert.InRange(both.First.Hp.Hundredths - both.Second, -2, 2));
                Assert.Equal(room.Banked, walk.Gold.Hundredths / 100);
            }
            Assert.Equal(v5.Ended switch { "win" => WalkEnd.Won, "failed" => WalkEnd.ShutOut, "wipe" => WalkEnd.WipedOut, _ => WalkEnd.Stalled }, walk.End);
        }
    }

    [Fact]
    public void AWoundIsAsBad()
    {
        Quest card = _game.Comes(new("easy"));
        Assert.All(All.Stars, one => Assert.Equal(one.Star, _game.Now.WoundStar(card with { Difficulty = new(one.Difficulty), Budget = Amount.Of(one.Budget) }).Halves / 2.0));
    }

    private Walk Fight(Walk walk, V5Room room, Share rest)
    {
        Assert.InRange(walk.Strength.Parts - room.Strength, -3, 3);
        Seq<Fighter> line = _game.Now.Line(walk);
        BattleRecord record = new(room.Outcome == "win" ? Outcome.Won : Outcome.WipedOut, Time.Start, [], room.CameOut.Zip(room.Down, (hp, isDown) => new CameOut(new(hp), isDown, false, Amount.Zero, Amount.Zero, Amount.Zero)).ToSeq());
        walk = _game.Now.Fought(walk, new(Somewhere, [], Amount.Of(room.Gold)), line, record);
        return record.IsWon ? walk.Rested(room.Most.Select(most => new Amount(most)).ToSeq(), rest) : walk;
    }

    private static Walk Check(Walk walk, V5Room room, Share fight)
    {
        CheckRoom check = room.Hazard is { } hazard ? new HazardRoom(Somewhere, "c1", SomeSkill, Enum.Parse<Holds>(hazard, ignoreCase: true), new(room.H)) : new PrizeRoom(Somewhere, "c1", SomeSkill, new HoldingLoot(new("gold"), Amount.Of(room.Prize), null));
        walk = walk.Checked(check, room.Most.Select(most => new Amount(most)).ToSeq(), room.IsPassed ? Share.All : Share.None, fight);
        return room.IsPassed && room.Prize > 0 ? walk with { Gold = walk.Gold + Amount.Of(room.Prize) } : walk;
    }
}
