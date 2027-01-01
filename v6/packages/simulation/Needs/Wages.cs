using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Needs;

/// <summary>Every merc is paid each week, wherever they are. Nobody pays the player's own person.</summary>
public static class Wages
{
    /// <summary>In whole gold, by the level they have, also if their Morale doesn't carry it.</summary>
    public static Amount WageOf(this Reading reading, Id<Unit> unit) => reading.Unit(unit) is not { Standing: Standing.Merc, IsAvatar: false } ? Amount.Zero
        : Rounding.ToWhole(reading.Raise(NeedsModule.Wage, unit, reading.The<NeedNumbers>().WageForWork * reading.WorkAt(Amount.Of(reading.LevelOf(unit))).AsShare()).Total);

    public static Amount WagesOfAWeek(this Reading reading) => reading.Mercs().Aggregate(Amount.Zero, (sum, unit) => sum + reading.WageOf(unit));

    internal static void Pay(Change change)
    {
        Amount gold = change.Now.WagesOfAWeek();
        if (gold == Amount.Zero) return;
        change.Owe(Holdings.Gold, gold, Line.Of("needs/wages"));
        change.Tell(new WagesPaid(gold));
    }
}
