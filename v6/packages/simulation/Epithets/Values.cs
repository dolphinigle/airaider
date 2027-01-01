using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

public static class Values
{
    /// <summary>The one they are called by. None: they have none.</summary>
    public static Earned? EpithetOf(this Reading reading, Id<Unit> unit) => reading.OwnEpithetsOf(unit).Shown;

    /// <summary>The oldest first.</summary>
    public static Seq<Earned> EpithetsOf(this Reading reading, Id<Unit> unit) => reading.OwnEpithetsOf(unit).All;

    /// <summary>How many different ones were earned in this game, whoever has them and wherever they are.</summary>
    public static int EpithetsEarned(this Reading reading) => reading.Of(EpithetState.First.Table).Count;

    public static FirstToEarn? FirstOf(this Reading reading, Key<Epithet> epithet) => reading.Row(EpithetState.First.Table, epithet);

    /// <summary>None: they never were a merc or thrall, or are gone.</summary>
    public static Deeds? DeedsOf(this Reading reading, Id<Unit> unit) => reading.Row(EpithetState.Deeds.Table, unit);

    /// <summary>In service, without the weeks they were retired.</summary>
    internal static int WeeksServed(this Reading reading, Id<Unit> unit) => reading.DeedsOf(unit) is { } deeds ? reading.Week() - deeds.Began - reading.Unit(unit).WeeksAway : 0;

    internal static OwnEpithets OwnEpithetsOf(this Reading reading, Id<Unit> unit) => reading.Row(EpithetState.Earned.Table, unit) ?? OwnEpithets.None;
}
