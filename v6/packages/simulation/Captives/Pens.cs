using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Captives;

/// <summary>Where captives are kept, what they are worth, and who is on the list.</summary>
public static class Pens
{
    public static int FreePens(this Reading reading) => Math.Max(0, reading.AllPens() - reading.Captives().Count);

    public static int AllPens(this Reading reading) => reading.Able<HoldsCaptives>().Sum(pens => pens.Ability.Each * reading.RoomsOf(pens.Building.Kind).Count);

    /// <summary>In gold, once they obey.</summary>
    public static Amount PriceOf(this Reading reading, Id<Unit> unit) => reading.PriceOf(reading.StarOf(unit));

    public static Amount PriceOf(this Reading reading, Star star) => reading.The<CaptiveNumbers>().Prices[star.Place()];

    /// <summary>As every list shows them: the newest first, and of those the dearest.</summary>
    public static Seq<Id<Unit>> NewestCaptives(this Reading reading) => reading.Captives()
        .OrderByDescending(unit => reading.Unit(unit).StandingSince).ThenByDescending(reading.PriceOf).ThenBy(unit => unit).ToSeq();

    /// <summary>In a row with a number for each star, from 1 to 5.</summary>
    internal static int Place(this Star star) => star.Halves - Star.Lowest.Halves;

    internal static bool IsOnTheRun(this Reading reading, Id<Unit> unit) => reading.WhyAway(unit) == DutyKind.Escaped;

    /// <summary>What nobody can do anything with.</summary>
    internal static Refusal? WhyNotCaptive(this Reading reading, Id<Unit> unit) => !reading.IsHere(unit) || reading.Unit(unit).Standing != Standing.Captive ? Refusal.Because("captives/no-captive", ("who", new Somebody(unit)))
        : reading.IsOnTheRun(unit) ? OnTheRun(unit) : null;

    internal static void Add(Registry to)
    {
        to.Command<SendToPens>(
            (reading, send) => !reading.IsHere(send.Thrall) || reading.Unit(send.Thrall).Standing != Standing.Thrall ? Refusal.Because("captives/no-thrall", ("who", new Somebody(send.Thrall)))
                : reading.IsOnTheRun(send.Thrall) ? OnTheRun(send.Thrall)
                : reading.LeavesBy(send.Thrall) is not null ? Leaves(send.Thrall)
                : reading.FreePens() == 0 ? Refusal.Because("captives/no-pen") : null,
            (change, send) =>
            {
                change.ChangeStanding(send.Thrall, Standing.Captive);
                change.Tell(new SentToPens(send.Thrall));
            });
        to.Offer<Id<Unit>>((reading, unit) => reading.Unit(unit).Standing == Standing.Thrall ? [new SendToPens(unit)] : []);
        to.Forbid<Demolish>((reading, demolish) => reading.BuildingAt(demolish.Room) is { } building
            && reading.Able<HoldsCaptives>().Any(pens => pens.Building.Kind == building && reading.FreePens() < pens.Ability.Each) ? Refusal.Because("captives/pens-in-use") : null);
        to.Hear<UnitJoined>((change, joined) => Begin(change, joined.Unit, joined.As));
        to.Hear<StandingChanged>((change, changed) => Begin(change, changed.Unit, changed.To));
        to.Hear<UnitLeft>((change, left) =>
        {
            Forget(change, left.Unit);
            change.Drop(CaptiveState.Recovery, left.Unit);
        });
    }

    internal static Refusal Leaves(Id<Unit> unit) => Refusal.Because("units/leaves-already", ("who", new Somebody(unit)));

    private static Refusal OnTheRun(Id<Unit> unit) => Refusal.Because("work/on-the-run", ("who", new Somebody(unit)));

    private static void Begin(Change change, Id<Unit> unit, Standing standing)
    {
        if (standing != Standing.Captive)
        {
            Forget(change, unit);
            return;
        }
        change.Put(CaptiveState.Captivity, unit, Captivity.New);
        change.Drop(CaptiveState.Recovery, unit);
    }

    private static void Forget(Change change, Id<Unit> unit)
    {
        change.Drop(CaptiveState.Captivity, unit);
        change.PutFirst(change.Now.First().Without(unit));
    }
}
