using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Modules;

/// <summary>The one list of all systems of the game, lowest first.</summary>
public static class GameModules
{
    public static IEnumerable<Module> All() =>
    [
        new CalendarModule(), new StockModule(), new UnitsModule(), new FightModule(), new FortModule(), new NeedsModule(), new NotBuiltYet(),
    ];
}
