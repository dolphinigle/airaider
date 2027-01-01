using Misfits.Core;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Retirement;

/// <summary>A merc of long standing leaves at the end of the week, and goes on writing to us. Until then they can stay after all.</summary>
public sealed record Retire(Id<Unit> Unit) : Command;

/// <summary>Whoever retired is a merc again from the next week on.</summary>
public sealed record Rehire(Id<Unit> Unit) : Command;

/// <summary>Whoever was called back stays where they are.</summary>
public sealed record CallOff(Id<Unit> Unit) : Command;

/// <summary>Whoever retired is gone for good, and somebody else has room.</summary>
public sealed record CutContact(Id<Unit> Unit) : Command;

internal static class Orders
{
    public static void Add(Registry to)
    {
        to.Command<Retire>(WhyNotRetire, (change, retire) => change.SetLeaving(retire.Unit, Departure.Retired), throwsDice: true);
        to.Command<Rehire>(WhyNotRehire, (change, rehire) => Returning.CallBack(change, rehire.Unit), throwsDice: true);
        to.Command<CallOff>(
            (reading, off) => reading.WhoComesBack() != off.Unit ? Refusal.Because("retirement/not-coming", Who(off.Unit))
                : reading.RoomForRetired() <= 0 ? Refusal.Because("retirement/place-given-away") : null,
            (change, off) => Returning.CallOff(change, off.Unit));
        to.Command<CutContact>(
            (reading, cut) => WhyNotRetired(reading, cut.Unit) ?? (reading.WhoComesBack() == cut.Unit ? Refusal.Because("retirement/is-coming", Who(cut.Unit)) : null),
            (change, cut) => change.Leave(cut.Unit, Departure.ContactCut));
        to.Offer<Id<Unit>>((reading, unit) => reading.Unit(unit).Standing switch
        {
            Standing.Merc when reading.MostRetired() > 0 && reading.LeavesBy(unit) is null => [new Retire(unit)],
            Standing.Retired when reading.WhoComesBack() == unit => [new CallOff(unit)],
            Standing.Retired => [new Rehire(unit), new CutContact(unit)],
            _ => [],
        });
    }

    private static Refusal? WhyNotRetire(Reading reading, Retire retire)
    {
        if (reading.WhyNotLeave(retire.Unit) is { } refusal) return refusal;
        Unit who = reading.Unit(retire.Unit);
        if (who.IsAvatar) return Refusal.Because("units/is-you");
        if (who.Standing != Standing.Merc) return Refusal.Because("retirement/only-mercs");
        if (reading.WhyAway(retire.Unit) is DutyKind.OnLoan) return Refusal.Because("retirement/on-loan", Who(retire.Unit));
        if (reading.MostRetired() == 0) return Refusal.Because("retirement/no-building");
        if (reading.The<RetirementNumbers>().WeeksAsMerc - reading.WeeksAsMerc(retire.Unit) is var weeks and > 0) return Refusal.Because("retirement/too-early", ("weeks", Amount.Of(weeks)));
        if (reading.WhoRetires() is { } other) return Refusal.Because("retirement/one-a-week", Who(other));
        return reading.RoomForRetired() <= 0 ? Refusal.Because("retirement/full", ("most", Amount.Of(reading.MostRetired()))) : null;
    }

    private static Refusal? WhyNotRehire(Reading reading, Rehire rehire)
    {
        if (WhyNotRetired(reading, rehire.Unit) is { } refusal) return refusal;
        if (reading.WhoComesBack() is { } other) return Refusal.Because("retirement/is-coming", Who(other));
        return reading.FreeBeds(Standing.Merc) == 0 ? Refusal.Because("retirement/no-bed") : null;
    }

    private static Refusal? WhyNotRetired(Reading reading, Id<Unit> unit) => reading.Unit(unit).Standing == Standing.Retired ? null : Refusal.Because("retirement/not-retired", Who(unit));

    private static (string, Said) Who(Id<Unit> unit) => ("who", new Somebody(unit));
}
