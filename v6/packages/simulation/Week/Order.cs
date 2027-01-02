using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Factions;
using Misfits.Finds;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Relations;
using Misfits.Relics;
using Misfits.Retirement;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Training;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Work;

namespace Misfits.Week;

/// <summary>
/// The order of a week. Why each line stands where it stands: docs/design/v6-modules/Week.md part 8. A new system gets its line here, and
/// nothing else in this module.
/// </summary>
internal static class Order
{
    /// <param name="Steps">Asked for when its turn comes, as they may hang on what came before.</param>
    /// <param name="IsAtHome">It throws no dice and doesn't hang on how the quest ended, so the player may see it beforehand.</param>
    private sealed record Turn(Func<Reading, IEnumerable<Step>> Steps, bool IsAtHome);

    private static readonly Turn ForeseeSpirits = Home(new Step("spirits foreseen", change => change.ForeseeSpirits(change.Now.LevelsNextWeek())));

    private static readonly Turn SetSpirits = Home(NeedsModule.SetSpirits);

    private static readonly Turn[] AfterForeseeing =
    [
        Hidden(AsksModule.RoundBegins),
        Hidden(RecordsModule.OpenLateGoals),
        // The quest
        Home(QuestsModule.SquadLeaves),
        Home(TrainingModule.SeatLessons),
        new(QuestsModule.Rooms, IsAtHome: false),
        Hidden(QuestsModule.SquadHome),
        // The week at home
        new(reading => reading.Run(), IsAtHome: true),
        Hidden(RelicsModule.Combine),
        Home(CaptivesModule.ConversionsGoOn),
        Home(CaptivesModule.TrainCaptives),
        Home(TradeModule.SalesDone),
        Home(VacationModule.CountIdle),
        Home(PrestigeModule.Count),
        Home(NeedsModule.Use),
        Home(NeedsModule.CountHunger),
        Hidden(RelationsModule.PeopleMeet),
        SetSpirits,
        Home(NeedsModule.PayWages),
        Home(WorkModule.Learn),
        Home(TrainingModule.LessonsPay),
        Hidden(QuestsModule.QuestLearned),
        Home(TrainingModule.LessonsEnd),
        Home(TradeModule.LoansPaid),
        Home(UnitsModule.LeaversGo),
        Hidden(RetirementModule.ComeBack),
        Home(FindsModule.WaitingLeave),
        // Into the same week's book as all that spoils.
        Home(FactionsModule.FavourFades),
        Home(StockModule.GoodsSpoil),
        Hidden(FactionsModule.LanesFill),
        Hidden(FactionsModule.RelationsMove),
        Hidden(FactionsModule.LooksAtThem),
        Home(TradeModule.SideQuestsLapse),
        Hidden(QuestsModule.OldCardsGo),
        Hidden(EpithetsModule.Look),
        Hidden(RecordsModule.CloseWeek),
        Hidden(new("the week is over", change => change.Tell(new WeekEnded(change.Now.Week())))),
        // The next one
        Hidden(CalendarModule.WeekTurns),
        Hidden(WorkModule.EndDuties),
        // Whoever escapes is off their job, and a faction's news is there before it asks for anything.
        Hidden(EventsModule.ThreatsCome),
        Hidden(EventsModule.NewsComes),
        Hidden(FactionsModule.WishQuests),
        Hidden(QuestsModule.DealBoard),
        Hidden(TradeModule.SideQuestsCome),
        Hidden(FindsModule.NewcomersCome),
        Hidden(RecordsModule.Print),
        Hidden(new("a week begins", change => change.Tell(new WeekBegan(change.Now.Week())))),
        Hidden(AsksModule.OldOnesClose),
    ];

    public static IEnumerable<Step> All(Reading reading) => StepsOf(reading, [ForeseeSpirits, .. AfterForeseeing]);

    public static IEnumerable<Step> AtHome(Reading reading) => StepsOf(reading, [ForeseeSpirits, .. AfterForeseeing.Where(turn => turn.IsAtHome)]);

    /// <summary>For working out what the first step of all wants to know: up to where Morale and Terror are set, as nothing after that changes them.</summary>
    public static IEnumerable<Step> UntilSpiritsAreSet(Reading reading) => StepsOf(reading, AfterForeseeing.TakeWhile(turn => turn != SetSpirits).Append(SetSpirits).Where(turn => turn.IsAtHome));

    private static IEnumerable<Step> StepsOf(Reading reading, IEnumerable<Turn> turns) => turns.SelectMany(turn => turn.Steps(reading));

    private static Turn Home(Step step) => new(_ => [step], IsAtHome: true);

    private static Turn Hidden(Step step) => new(_ => [step], IsAtHome: false);
}
