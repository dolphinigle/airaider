using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;

namespace Misfits.Factions.Tests;

/// <summary>What the tests of Factions do again and again.</summary>
internal static class Meeting
{
    public static readonly Key<Faction> Elves = new("elven-woods"), Orcs = new("orc-horde"), Wolfkin = new("wolfkin-tribes"), Northerners = new("northern-jarldom"), Westerners = new("western-kingdom");
    public static readonly Key<BuildingKind> Embassy = new("embassy");
    public static readonly Key<FavourStep> Acknowledged = new("acknowledged"), Trusted = new("trusted"), Forty = new("favour-40"), Eighty = new("favour-80"), Highest = new("favour-1000");
    public static readonly Key<Difficulty> Easy = new("easy"), Nightmare = new("nightmare");
    public static readonly Key<RelationKind> War = new("war"), ColdWar = new("cold-war"), Alliance = new("military-alliance"), TradeWar = new("trade-war");
    public static readonly Line Test = Line.Of("test/from");

    /// <summary>They have met us, and none of them minds us.</summary>
    public static TestGame Met() => Company.With(Embassy, 1);

    /// <summary>Exactly so much favour, however it came.</summary>
    public static void Likes(this TestGame game, Key<Faction> faction, double favour) => game.Hold((Favour.HoldingOf(faction).Name, favour));

    /// <summary>A week goes by, and what they feel and send is all that happens in it.</summary>
    public static Seq<Fact> AWeekOfTheirs(this TestGame game)
    {
        Seq<Fact> told = [.. new[] { FactionsModule.FavourFades, FactionsModule.LanesFill, FactionsModule.RelationsMove, FactionsModule.LooksAtThem }.SelectMany(game.Do)];
        game.NextWeek();
        return told;
    }

    /// <summary>The next week's board, dealt when the factions have said what they want of it.</summary>
    public static Seq<Quest> NextBoard(this TestGame game)
    {
        game.NextWeek();
        game.Do(FactionsModule.WishQuests);
        game.Do(QuestsModule.DealBoard);
        return game.Now.Board();
    }

    public static Seq<Quest> TheirsOn(this TestGame game, Seq<Quest> board) => board.Where(quest => game.Now.DealOf(quest.Id) is not null).ToSeq();

    /// <summary>It was won, however.</summary>
    public static void Wins(this TestGame game, Quest quest) => game.Do(change => change.Tell(new QuestGone(quest, Ending.Won)));
}
