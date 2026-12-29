using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Prestige;
using Misfits.Relics;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
namespace Misfits.Game;

/// <summary>The one list of all systems, lowest first.</summary>
public static class GameRules
{
    public static Rules Load(IReadOnlyDictionary<Key<BuildingDef>, BuildingDef> buildings, params Module[] more) =>
        new([new CalendarModule(), new UnitsModule(), new FortModule(buildings), new WorkModule(), new RelicsModule(), new PrestigeModule(), new WeekModule(), .. more]);
}
