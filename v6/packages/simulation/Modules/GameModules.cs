using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Captives;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Finds;
using Misfits.Fort;
using Misfits.Items;
using Misfits.Needs;
using Misfits.NewGame;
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
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Modules;

/// <summary>The one list of all systems of the game, lowest first.</summary>
public static class GameModules
{
    public static IEnumerable<Module> All() =>
    [
        new AsksModule(), new CalendarModule(), new StockModule(), new UnitsModule(), new FortModule(), new WorkModule(), new VacationModule(), new TrainingModule(), new ItemsModule(), new RelicsModule(), new FightModule(), new NeedsModule(),
        new CaptivesModule(), new FindsModule(), new RelationsModule(), new QuestsModule(), new FactionsModule(), new TradeModule(), new EpithetsModule(), new PrestigeModule(), new RetirementModule(), new EventsModule(), new RecordsModule(), new WeekModule(), new NewGameModule(),
    ];
}
