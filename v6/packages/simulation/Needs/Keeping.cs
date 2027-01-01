using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Vacation;
using Misfits.Work;

namespace Misfits.Needs;

/// <summary>How far the thralls are kept in line. Where they are not, they fear less, and take less of what would make them.</summary>
public static class Keeping
{
    // Every thrall's Terror asks for the same share.
    private static readonly Derived<bool, Share> Kept = new("how far thralls are kept in line", (reading, hasWorked) =>
        (Control: reading.Control(hasWorked), Defiance: reading.Defiance()) is var (control, defiance) && control >= defiance ? Share.All
            : new(Rounding.Divide((Int128)control.Hundredths * Share.Whole, defiance.Hundredths)));

    /// <summary>What the people who watch over the thralls get done.</summary>
    public static Amount Control(this Reading reading) => reading.Control(hasWorked: false);

    /// <summary>Of all thralls but those on vacation, each by the level they have, also if their Terror doesn't carry it.</summary>
    public static Amount Defiance(this Reading reading) => reading.Thralls().Where(unit => !reading.IsOnVacation(unit)).Aggregate(Amount.Zero, (sum, unit) => sum + reading.DefianceAt(reading.LevelOf(unit)));

    public static Amount DefianceAt(this Reading reading, int level) => reading.The<NeedNumbers>().Defiance is var levels ? levels[Math.Min(level, levels.Count) - 1] : default;

    public static Share ControlShare(this Reading reading) => reading.ControlShare(hasWorked: false);

    internal static Share ControlShare(this Reading reading, bool hasWorked) => reading.Get(Kept, hasWorked);

    /// <summary>What a building that keeps thralls in line gives with so much output.</summary>
    public static Amount ControlOf(this Reading reading, Amount output) => output * reading.The<NeedNumbers>().ControlForWork.AsShare();

    private static Amount Control(this Reading reading, bool hasWorked) =>
        reading.ControlOf(reading.Able<GivesControl>().Aggregate(Amount.Zero, (sum, able) => sum + reading.OutputOfThisWeek(able.Building.Kind, hasWorked)));
}
