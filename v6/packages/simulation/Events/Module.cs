using Misfits.Core;

namespace Misfits.Events;

/// <summary>The week's news: what it tells of, and what it does; and the raiders, debt collectors and runaways that are part of it.</summary>
public sealed class EventsModule : Module
{
    /// <summary>In weeks, after somebody has run away.</summary>
    public static readonly Stat<TheGame, Amount> EscapeGap = Stat.OfGame<Amount>("EscapeGap");

    /// <summary>In the new week, before the board is dealt: who threatens us puts a card on it.</summary>
    public static readonly Step ThreatsCome = new("threats come", Threats.Come, ThrowsDice: true);

    /// <summary>After the threats, since they are told first.</summary>
    public static readonly Step NewsComes = new("news comes", Newspaper.Come, ThrowsDice: true);

    public override void Add(Registry to)
    {
        to.Content<Event>("events/events");
        to.Content<StarSize>("events/sizes");
        to.Numbers<EventNumbers>("events/numbers");
        to.Part(EventState.Queue.Table);
        to.Part(EventState.Told.Table);
        to.Part(EventState.LastTold.Table);
        to.Part(EventState.Running.Table);
        to.Part(EventState.Threats.Table);
        to.Part(EventState.Clocks.Part);
        to.Language<Outcome>();
        AddOutcomes(to);
        to.Language<Threat>();
        to.Says<Raiders>();
        to.Says<Collectors>();
        to.Says<Runaway>();
        to.Said<StoryTitle>((reading, title) => new Word($"[{reading.NewsStory(title.Story)?.Event}]"));
        to.Stat(EscapeGap);
        AddFacts(to);
        NewsToCome.Add(to);
        ToNumbers.Add(to);
        Threats.Add(to);
        ContentRules.Add(to);
    }

    private static void AddFacts(Registry to)
    {
        to.Fact<EventCame>();
        to.Fact<EventWoreOff>();
        to.Fact<RaidCame>();
        to.Fact<RaidWarned>();
        to.Fact<CollectorsCame>();
        to.Fact<FortFell>();
        to.Fact<FortPlundered>();
        to.Fact<UnitRanAway>();
        to.Fact<UnitCaughtAgain>();
    }

    private static void AddOutcomes(Registry to)
    {
        to.Says<MovesGold>();
        to.Says<MovesGood>();
        to.Says<RaidersTake>();
        to.Says<MovesWork>();
        to.Says<MovesOutput>();
        to.Says<MovesNeed>();
        to.Says<MovesMorale>();
        to.Says<MovesTerror>();
        to.Says<TiesThem>();
        to.Says<TeachesThem>();
        to.Says<MovesTraining>();
        to.Says<MovesRecoveryOf>();
        to.Says<HurtsThem>();
        to.Says<HealsSomebody>();
        to.Condition<SomebodyIsHurt>((reading, _, _) => ToPeople.WoundsHere(reading).Count > 0);
        to.Says<BringsFind>();
        to.Says<BringsItem>();
        to.Says<MovesFavour>();
        to.Says<MovesQuestPay>();
        to.Says<HardensQuest>();
        to.Says<LaysOnQuests>();
        to.Says<FillsBoard>();
        to.Says<BringsQuest>();
        to.Says<RuinsGoodsOfNeed>();
        to.Says<RuinsGoodsOfBuilding>();
    }
}
