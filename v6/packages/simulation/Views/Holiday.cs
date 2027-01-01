using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Vacation;

namespace Misfits.Views;

/// <summary>The Holiday Room from inside: its places with who is there, and everybody else with nothing to do.</summary>
/// <param name="Idle">Whoever has been idle longest first, and last those who may not come.</param>
/// <param name="Saves">How much less somebody on vacation uses.</param>
public sealed record HolidayView(Seq<VacationPlaceView> Places, Seq<IdlerView> Idle, Share Saves)
{
    public int Taken => Places.Count(place => place.Guests.Count > 0);
    public int Open => Places.Count(place => place.FromTier is null);
}

/// <param name="Number">From 1.</param>
/// <param name="FromTier">The building needs this tier for it. None: it is there.</param>
public sealed record VacationPlaceView(int Number, Seq<GuestView> Guests, int? FromTier)
{
    /// <summary>A thrall has it to themselves so far, and another may come.</summary>
    public bool HasHalf => Guests is [{ IsHalf: true }];
}

/// <param name="Weeks">Behind them. None yet: they came this week.</param>
/// <param name="IsHalf">Two of them share a place.</param>
public sealed record GuestView(PersonView Who, int Weeks, bool IsHalf);

/// <param name="Weeks">Behind them without anything to do.</param>
/// <param name="WhyNot">Why they can't go on vacation at all.</param>
public sealed record IdlerView(PersonView Who, int Weeks, Line? WhyNot);

public static class HolidayShown
{
    public static HolidayView HolidayView(this Reading reading)
    {
        Seq<Guest> guests = reading.OnVacation();
        int open = reading.VacationPlaces();
        (Building room, GivesVacation gives) = reading.Able<GivesVacation>().Single();
        int highest = Math.Min(reading.Def(room.Kind).HighestTier, gives.ByTier.Count);
        bool takesThralls = reading.TakesThralls();
        return new(
            Enumerable.Range(1, gives.ByTier[highest - 1]).Select(place => new VacationPlaceView(place, guests.Where(guest => guest.Place == place).Select(Of).ToSeq(), place <= open ? null : 1 + gives.ByTier.Index().First(tier => tier.Item >= place).Index)).ToSeq(),
            reading.Here().Where(unit => reading.IsIdle(unit) && !reading.IsOnVacation(unit)).Select(Idler).OrderBy(one => one.WhyNot is not null).ThenByDescending(one => one.Weeks).ThenBy(one => one.Who.Unit).ToSeq(),
            Share.All - reading.The<VacationNumbers>().Uses);

        GuestView Of(Guest guest) => new(reading.PersonView(guest.Unit), reading.VacationWeeks(guest.Unit), reading.Unit(guest.Unit).Standing == Standing.Thrall);
        IdlerView Idler(Id<Unit> unit) => new(reading.PersonView(unit), reading.IdleWeeks(unit), takesThralls || reading.Unit(unit).Standing == Standing.Merc ? null : Line.Of("vacation/no-thralls"));
    }

    /// <summary>What sends somebody idle there. A merc takes the whole place, whoever of two is pressed.</summary>
    /// <param name="inPlaceOf">None: into what is free of it.</param>
    public static Command ToVacation(this VacationPlaceView place, Id<Unit> unit, Id<Unit>? inPlaceOf) => new GiveVacation(unit, place.Number) { InPlaceOf = inPlaceOf };
}
