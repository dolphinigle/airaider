using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Vacation;

/// <summary>Sends somebody idle on vacation.</summary>
/// <param name="Place">From 1.</param>
public sealed record GiveVacation(Id<Unit> Unit, int Place) : Command
{
    /// <summary>Somebody who has the place now. For a merc both thralls of a place go.</summary>
    public Id<Unit>? InPlaceOf { get; init; }
}

/// <summary>Told once a week of each.</summary>
/// <param name="Weeks">In a row, with this one.</param>
public sealed record WasOnVacation(Id<Unit> Unit, int Weeks) : Fact;

/// <param name="Place">From 1.</param>
public sealed record Guest(Id<Unit> Unit, int Place);

/// <summary>
/// Who has nothing to do, and who of them is on vacation. A place takes one merc or two thralls. What is seen while planning is what the
/// end of the week writes down.
/// </summary>
public static class Holidays
{
    private const int Halves = 2;

    private static readonly Derived<TheGame, Seq<Guest>> Now = new("who is on vacation", (reading, _) => reading.Of(VacationState.Counted.Part).Week == reading.Week() ? InOrder(reading.Of(VacationState.Stays.Table).Select(row => new Guest(row.Key, row.Value.Place))) : Fill(reading));

    /// <summary>A merc or thrall without a job, a sickbed or anything else to do.</summary>
    public static bool IsIdle(this Reading reading, Id<Unit> unit) =>
        reading.IsOfTheCompany(unit) && reading.SeatOf(unit) is null && reading.DutyOf(unit) is null;

    /// <summary>For how many weeks. Whoever became idle in this one: none yet.</summary>
    public static int IdleWeeks(this Reading reading, Id<Unit> unit) => reading.Week() - IdleSince(reading, unit);

    /// <summary>For how many weeks somebody has been on vacation. Whoever went in this one: none yet.</summary>
    public static int VacationWeeks(this Reading reading, Id<Unit> unit) => reading.Week() - (reading.Row(VacationState.Stays.Table, unit)?.Since ?? reading.Week());

    /// <summary>Whether thralls may go as well.</summary>
    public static bool TakesThralls(this Reading reading) => reading.Able<TakesThrallsOnVacation>().Count > 0;

    public static int VacationPlaces(this Reading reading) =>
        reading.Able<GivesVacation>().Sum(room => room.Ability.ByTier[Math.Min(room.Building.Tier, room.Ability.ByTier.Count) - 1]);

    /// <summary>By place. First whoever has one, then whoever is idle longest.</summary>
    public static Seq<Guest> OnVacation(this Reading reading) => reading.Get(Now);

    public static bool IsOnVacation(this Reading reading, Id<Unit> unit) => reading.OnVacation().Any(guest => guest.Unit == unit);

    /// <summary>How much of what they need they use this week.</summary>
    public static Share UseShare(this Reading reading, Id<Unit> unit)
    {
        if (reading.IsOnVacation(unit)) return reading.The<VacationNumbers>().Uses;
        return reading.IsIdle(unit) && reading.Able<SparesTheIdle>().Any(room => room.Building.Tier >= room.Ability.FromTier) ? reading.The<VacationNumbers>().UsesIdle : Share.All;
    }

    internal static void Add(Registry to)
    {
        to.Command<GiveVacation>(WhyNot, (change, give) =>
        {
            // The others keep the places they were seen in.
            WriteDown(change);
            foreach (Id<Unit> sent in SentOut(change.Now, give)) change.Drop(VacationState.Stays, sent);
            change.Put(VacationState.Stays, give.Unit, new(give.Place, change.Now.Week()));
        });
        to.Offer<Id<Unit>>((reading, unit) => reading.IsIdle(unit) && !reading.IsOnVacation(unit)
            ? Enumerable.Range(1, reading.VacationPlaces()).Select(place => new GiveVacation(unit, place) { InPlaceOf = reading.OnVacation().FirstOrDefault(guest => guest.Place == place)?.Unit }) : []);
        to.Hear<UnitLeft>((change, left) =>
        {
            change.Drop(VacationState.Idle, left.Unit);
            change.Drop(VacationState.Stays, left.Unit);
        });
        to.GivesTo<OneUnit>((reading, stat, one) => stat == UnitsModule.Growth && reading.IsOnVacation(one.Unit) ? [new Bonus(Line.Of("vacation/resting"), one) { Times = Share.None }] : []);
        to.Condition<OnVacation>((reading, asked, cast) => reading.IsOnVacation(cast.Who(asked.Who)));
    }

    /// <summary>From here to the end of the week nothing changes who is idle.</summary>
    internal static void Count(Change change)
    {
        int week = change.Now.Week();
        WriteDown(change);
        foreach (Id<Unit> unit in change.Now.Here())
            if (!change.Now.IsIdle(unit)) change.Drop(VacationState.Idle, unit);
            else if (change.Now.Row(VacationState.Idle.Table, unit) is null) change.Put(VacationState.Idle, unit, new(week));
        foreach ((Id<Unit> unit, Stay stay) in change.Now.Of(VacationState.Stays.Table)) change.Tell(new WasOnVacation(unit, week - stay.Since + 1));
        change.Set(VacationState.Counted, new(week));
    }

    private static Seq<Guest> InOrder(IEnumerable<Guest> guests) => guests.OrderBy(guest => guest.Place).ThenBy(guest => guest.Unit).ToSeq();

    private static void WriteDown(Change change)
    {
        Seq<Guest> guests = change.Now.OnVacation();
        foreach (Id<Unit> unit in change.Now.Of(VacationState.Stays.Table).Keys)
            if (!guests.Any(guest => guest.Unit == unit)) change.Drop(VacationState.Stays, unit);
        foreach (Guest guest in guests)
            if (change.Now.Row(VacationState.Stays.Table, guest.Unit) is null) change.Put(VacationState.Stays, guest.Unit, new(guest.Place, change.Now.Week()));
    }

    private static Seq<Guest> Fill(Reading reading)
    {
        int places = reading.VacationPlaces();
        if (places == 0) return [];
        bool takesThralls = reading.TakesThralls();
        int[] free = [.. Enumerable.Repeat(Halves, places)];
        List<Guest> guests = [];
        foreach ((Id<Unit> unit, Stay stay) in reading.Of(VacationState.Stays.Table))
            if (stay.Place <= places && reading.IsIdle(unit) && free[stay.Place - 1] >= Takes(reading, unit)) Give(unit, stay.Place);
        foreach (Id<Unit> unit in reading.Here()
            .Where(unit => reading.IsIdle(unit) && (takesThralls || reading.Unit(unit).Standing == Standing.Merc) && !guests.Any(guest => guest.Unit == unit))
            .OrderBy(unit => IdleSince(reading, unit)).ThenBy(unit => unit))
        {
            // A half that is open is taken before a whole place.
            int takes = Takes(reading, unit), place = 1 + (takes < Halves && Array.IndexOf(free, takes) is var half and >= 0 ? half : Array.IndexOf(free, Halves));
            if (place > 0) Give(unit, place);
        }
        return InOrder(guests);

        void Give(Id<Unit> unit, int place)
        {
            guests.Add(new(unit, place));
            free[place - 1] -= Takes(reading, unit);
        }
    }

    private static Refusal? WhyNot(Reading reading, GiveVacation give)
    {
        if (!reading.IsIdle(give.Unit)) return Refusal.Because("vacation/not-idle", ("who", new Somebody(give.Unit)));
        if (give.Place < 1 || give.Place > reading.VacationPlaces()) return Refusal.Because("vacation/no-such-place");
        if (reading.Unit(give.Unit).Standing == Standing.Thrall && !reading.TakesThralls()) return Refusal.Because("vacation/no-thralls");
        Guest[] there = [.. reading.OnVacation().Where(guest => guest.Place == give.Place)];
        if (there.Any(guest => guest.Unit == give.Unit)) return Refusal.Because("vacation/is-there-already", ("who", new Somebody(give.Unit)));
        if (give.InPlaceOf is { } other && !there.Any(guest => guest.Unit == other)) return Refusal.Because("vacation/not-their-place", ("who", new Somebody(other)));
        int taken = there.Where(guest => !SentOut(reading, give).Contains(guest.Unit)).Sum(guest => Takes(reading, guest.Unit));
        return taken + Takes(reading, give.Unit) > Halves ? Refusal.Because("vacation/place-full") : null;
    }

    /// <summary>Whoever loses the place for it: the one named, and for a merc the whole place.</summary>
    private static Seq<Id<Unit>> SentOut(Reading reading, GiveVacation give) => give.InPlaceOf is null ? [] : reading.OnVacation()
        .Where(guest => guest.Place == give.Place && (guest.Unit == give.InPlaceOf || Takes(reading, give.Unit) == Halves))
        .Select(guest => guest.Unit).ToSeq();

    private static int Takes(Reading reading, Id<Unit> unit) => reading.Unit(unit).Standing == Standing.Merc ? Halves : 1;

    private static int IdleSince(Reading reading, Id<Unit> unit) => reading.Row(VacationState.Idle.Table, unit)?.Week ?? reading.Week();
}
