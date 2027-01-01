using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>These raiders are on their way to us.</summary>
public sealed record RaidIsComing(Key<EnemyKind> By) : Condition;

/// <summary>They were here last week, and we didn't beat them.</summary>
public sealed record RaidWasLost(Key<EnemyKind> By) : Condition;

/// <summary>Somebody we held has just run away.</summary>
public sealed record JustEscaped(Role<Id<Unit>> Who) : Condition;

/// <summary>The week's news. So far only what it is written in; which one comes, and what it does, comes with 6.6, and until then nobody raids or runs.</summary>
public sealed class EventsModule : Module
{
    public override void Add(Registry to)
    {
        to.Content<Event>("events/events");
        to.Language<Outcome>();
        AddOutcomes(to);
        to.Condition<RaidIsComing>((_, _, _) => false);
        to.Condition<RaidWasLost>((_, _, _) => false);
        to.Condition<JustEscaped>((_, _, _) => false);
        to.Fact<RaidWarned>();
        to.Fact<UnitCaughtAgain>();
        ContentRules.Add(to);
    }

    private static void AddOutcomes(Registry to)
    {
        to.Says<MovesGold>();
        to.Says<MovesGood>();
        to.Says<MovesWork>();
        to.Says<MovesOutput>();
        to.Says<MovesNeed>();
        to.Says<MovesMorale>();
        to.Says<MovesTerror>();
        to.Says<TiesThem>();
        to.Says<TeachesThem>();
        to.Says<MovesTraining>();
        to.Says<MovesRecoveryOf>();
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
