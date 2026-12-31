using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Retirement;

/// <summary>Who is retired, and how many more the fort can keep track of.</summary>
public static class Retirees
{
    private static readonly Derived<TheGame, Seq<Id<Unit>>> All = new("who is retired", (reading, _) => reading.Of(RetirementState.Epilogues.Table).Keys
        .Where(unit => reading.Unit(unit).Standing == Standing.Retired)
        .OrderByDescending(unit => reading.Unit(unit).LeftIn).ThenBy(unit => unit).ToSeq());

    /// <summary>Whoever left last comes first. Who was called back is still among them.</summary>
    public static Seq<Id<Unit>> Retired(this Reading reading) => reading.Get(All);

    public static IEnumerable<Id<Unit>> RetiredIn(this Reading reading, Key<NewHome> home) => reading.Retired().Where(unit => reading.EpilogueOf(unit)!.Home == home);

    /// <summary>What became of them. It stays when they come back, and when contact is cut. None: they never retired.</summary>
    public static Epilogue? EpilogueOf(this Reading reading, Id<Unit> unit) => reading.Row(RetirementState.Epilogues.Table, unit);

    /// <summary>Who retired and who came back, as the paper of that week tells it.</summary>
    public static RetirementNews NewsOfRetirement(this Reading reading, int week) => reading.Row(RetirementState.News.Table, week) ?? new();

    /// <summary>At the end of this week.</summary>
    public static Id<Unit>? WhoRetires(this Reading reading) => reading.Mercs().Where(unit => reading.LeavesBy(unit) == Departure.Retired).Cast<Id<Unit>?>().FirstOrDefault();

    public static Id<Unit>? WhoComesBack(this Reading reading) => reading.Of(RetirementState.Coming.Part).Unit;

    /// <summary>None: nobody can retire here yet.</summary>
    public static int MostRetired(this Reading reading) => reading.Able<KeepsRetired>().Sum(room => room.Ability.ByTier[Math.Min(room.Building.Tier, room.Ability.ByTier.Count) - 1]);

    /// <summary>For so many more. Whoever is coming back needs no place any more, whoever is leaving has theirs.</summary>
    public static int RoomForRetired(this Reading reading) =>
        reading.MostRetired() - reading.Retired().Count + (reading.WhoComesBack() is null ? 0 : 1) - (reading.WhoRetires() is null ? 0 : 1);

    /// <summary>Only as a merc, and since they last came back.</summary>
    public static int WeeksAsMerc(this Reading reading, Id<Unit> unit) =>
        reading.Unit(unit) is { Standing: Standing.Merc } who ? reading.Week() - Math.Max(who.StandingSince!.Value, who.BackSince ?? int.MinValue) : 0;
}
