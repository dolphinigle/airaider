using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;

namespace Misfits.Quests.Tests;

/// <summary>What the tests of Quests do again and again.</summary>
internal static class Questing
{
    public static readonly Key<Difficulty> Easy = new("easy"), Medium = new("medium"), Hard = new("hard"), Nightmare = new("nightmare");
    public static readonly Key<BuildingKind> WarRoom = new("war-room"), Arsenal = new("arsenal");
    public static readonly Key<UpgradeKind> RegionMap = new("war-room/region-map"), DangerMap = new("war-room/danger-map"), NightmareMap = new("war-room/nightmare-map"),
        ScoutReports = new("war-room/scout-reports"), InformantsLetters = new("war-room/informants-letters"), CaptainsOrders = new("war-room/captain-s-orders");

    /// <summary>A War Room that offers everything.</summary>
    public static TestGame AllOpen(params Key<UpgradeKind>[] besides) => Company.With(WarRoom, 4, [RegionMap, DangerMap, NightmareMap, .. besides]);

    /// <summary>The next week, and nothing of it but its board.</summary>
    public static Seq<Quest> NextBoard(this TestGame game)
    {
        game.NextWeek();
        return game.DealBoard();
    }

    public static Seq<Quest> DealBoard(this TestGame game)
    {
        game.Do(QuestsModule.DealBoard);
        return game.Now.Board();
    }

    /// <summary>The button Auto.</summary>
    public static AutoSquad Auto(this TestGame game) => new(game.Now.PlanNow().Quest is { } quest ? game.Now.Get(Fitting.OfCard, quest).Select(goer => goer.Unit).ToSeq() : []);

    /// <summary>The button Send, if the squad can go, and the week's end that lets them leave.</summary>
    public static Seq<Fact> Leaves(this TestGame game)
    {
        if (game.Now.PlanNow().Quest is { } quest && game.Now.IsSquadReady(quest) && !game.Now.IsSent(quest)) game.Must(new SendSquad(quest));
        return game.Do(QuestsModule.SquadLeaves);
    }

    /// <summary>A card from outside, for one week.</summary>
    public static Quest Comes(this TestGame game, Key<Difficulty> difficulty, QuestWish? wish = null, Origin origin = Origin.Outside)
    {
        Id<Quest> id = default;
        game.Do(change => id = change.AddCard(new(origin, 1) { Difficulty = difficulty, Wish = wish ?? QuestWish.None }));
        return game.Now.Quest(id)!;
    }

    /// <summary>Many of them, one after the other, each in a week of its own.</summary>
    public static Quest[] ManyCome(this TestGame game, int count, Key<Difficulty> difficulty, QuestWish? wish = null, Origin origin = Origin.Outside) => [.. Enumerable.Range(0, count).Select(_ =>
    {
        Quest quest = game.Comes(difficulty, wish, origin);
        game.Do(change => change.RemoveCard(quest.Id));
        game.NextWeek();
        return quest;
    })];

    /// <summary>The whole of what there is to win.</summary>
    public static Amount GoldOf(this Quest quest) => quest.Rooms.Aggregate(Amount.Zero, (sum, room) => sum + room switch
    {
        FightRoom fight => fight.Gold,
        TreasureRoom treasure => treasure.Gold,
        PrizeRoom { Prize: Finds.HoldingLoot { What: var what } gold } when what == Holdings.Gold => gold.HowMuch,
        _ => Amount.Zero,
    });
}

/// <summary>Until Prestige is built, the level of the world comes from here.</summary>
internal sealed class WorldOf(int level) : Module
{
    public override void Add(Registry to) => to.Gives((_, stat) => stat.Name == Finds.FindsModule.WorldLevel.Name ? [new Bonus(Line.Of("test/world"), new WholeGame()) { Plus = Amount.Of(level - 1).Hundredths }] : []);
}
