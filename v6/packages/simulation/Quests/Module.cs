using Misfits.Core;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Quests;

/// <summary>The map, its places, and the quests that lead there.</summary>
public sealed class QuestsModule : Module
{
    /// <summary>How many quests a board has.</summary>
    public static readonly Stat<TheGame, Amount> BoardCards = Stat.OfGame<Amount>("BoardCards");

    /// <summary>What of the gold they find comes home.</summary>
    public static readonly Stat<Id<Quest>, Share> QuestGold = new("QuestGold", (reading, quest) => [new WholeGame(), .. SquadOf(reading, quest).Select(unit => new OneUnit(unit))]);
    /// <summary>Of all foes on a quest.</summary>
    public static readonly Stat<Id<Quest>, Share> FoeHp = new("FoeHp", (_, _) => [new WholeGame()]);
    /// <summary>What the others of a squad do because this one is with them.</summary>
    public static readonly Stat<Id<Unit>, Share> LeadsSquad = new("LeadsSquad", (_, unit) => [new OneUnit(unit)]);

    /// <summary>Before anything happens at home.</summary>
    public static readonly Step SquadLeaves = new("the squad leaves", Walks.Leave);
    public static readonly Step SquadHome = new("the squad is home", Walks.ComeHome, ThrowsDice: true);
    /// <summary>Once Morale is known: nobody rises above what it carries.</summary>
    public static readonly Step QuestLearned = new("the quest has taught", Walks.Teach);

    /// <summary>Before the week is over, so that whoever waited for it knows.</summary>
    public static readonly Step OldCardsGo = new("quests nobody went on are gone", Boards.TakeOffTheOld);

    /// <summary>In the new week: after whatever wants something of the board.</summary>
    public static readonly Step DealBoard = new("the board is dealt", Boards.Deal, ThrowsDice: true);
    public static readonly Step DealFirstBoard = new("the first board is dealt", Boards.DealTheFirst, ThrowsDice: true);

    /// <summary>One each, once the squad has left. When the last of them comes, they are on their way home.</summary>
    public static IEnumerable<Step> Rooms(Reading reading) => reading.Rooms();

    public override void Add(Registry to)
    {
        to.Says<OpensBoard>();
        to.Says<OffersQuests>();
        to.Says<AimsReward>();
        to.Says<ShunsReward>();
        to.Says<HelpsAtChecks>();
        to.Language<QuestRoom>();
        to.Says<FightRoom>();
        to.Says<PrizeRoom>();
        to.Says<HazardRoom>();
        to.Says<TreasureRoom>();
        to.Stat(BoardCards);
        to.Stat(QuestGold);
        to.Stat(FoeHp);
        to.Stat(LeadsSquad);
        to.Content<Weather>("quests/weathers");
        to.Content<Country>("quests/countries");
        to.Content<LandKind>("quests/land-kinds");
        to.Content<Land>("quests/lands");
        to.Content<PlaceKind>("quests/place-kinds");
        to.Content<Place>("quests/places");
        to.Content<Mix>("quests/mixes");
        to.Content<QuestCondition>("quests/conditions");
        to.Content<CurioClips>("quests/curio-voices");
        to.Content<QuestShape>("quests/difficulties");
        to.Numbers<QuestNumbers>("quests/numbers");
        ContentRules.Add(to);
        to.Part(QuestState.Board.Table);
        to.Part(QuestState.Lying.Table);
        to.Part(QuestState.Picked.Part);
        to.Part(QuestState.Chosen.Table);
        to.Part(QuestState.Orders.Part);
        to.Part(QuestState.Wishes.Part);
        to.Part(QuestState.Reach.Part);
        to.Part(QuestState.Walk.Part);
        to.Fact<BoardDealt>();
        to.Fact<QuestGone>();
        to.Fact<SquadLeft>();
        to.Fact<RoomEntered>();
        to.Fact<FightEnded>();
        to.Fact<CheckDone>();
        to.Fact<CurioMet>();
        to.Fact<PrizeFound>();
        to.Fact<TreasureFound>();
        to.Fact<QuestEnded>();
        to.Fact<QuestWon>();
        WalkConditions.Add(to);
        WarRoom.Add(to);
        Lying.Add(to);
        Boards.Add(to);
        Squads.Add(to);
        Packing.Add(to);
        Fitting.Add(to);
        Talks.Add(to);
    }

    /// <summary>Who is on it, or would go.</summary>
    private static IEnumerable<Id<Unit>> SquadOf(Reading reading, Id<Quest> quest) => reading.WalkNow() is { } walk && walk.Quest.Id == quest ? walk.Squad.Select(walker => walker.Unit)
        : reading.PlanNow() is var plan && plan.Quest == quest ? plan.Squad.Select(goer => goer.Unit) : [];
}
