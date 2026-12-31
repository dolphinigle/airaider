using Misfits.Core;

namespace Misfits.Quests;

/// <summary>The map, its places, and the quests that lead there.</summary>
public sealed class QuestsModule : Module
{
    /// <summary>How many quests a board has.</summary>
    public static readonly Stat<TheGame, Amount> BoardCards = Stat.OfGame<Amount>("BoardCards");

    /// <summary>In the new week: after whatever wants something of the board.</summary>
    public static readonly Step DealBoard = new("the board is dealt", Boards.Deal, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Says<OpensBoard>();
        to.Says<OffersQuests>();
        to.Says<AimsReward>();
        to.Says<ShunsReward>();
        to.Language<QuestRoom>();
        to.Says<FightRoom>();
        to.Says<PrizeRoom>();
        to.Says<HazardRoom>();
        to.Says<TreasureRoom>();
        to.Stat(BoardCards);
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
        to.Part(QuestState.Plan.Part);
        to.Part(QuestState.Orders.Part);
        to.Part(QuestState.Wishes.Part);
        to.Part(QuestState.Reach.Part);
        to.Fact<BoardDealt>();
        to.Fact<QuestGone>();
        WarRoom.Add(to);
        Lying.Add(to);
        Boards.Add(to);
        Squads.Add(to);
        Packing.Add(to);
    }
}
