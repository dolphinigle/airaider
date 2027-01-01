using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Week;

/// <param name="After">What there is of it when the week is over.</param>
/// <param name="Page">What comes in and goes out, and why.</param>
public sealed record Outlook(Holding What, Amount After, BookPage Page);

/// <param name="Told">Everything that happens at home, in its order.</param>
public sealed record Forecast(Seq<Fact> Told, Seq<Outlook> Stock);

/// <summary>
/// What this week brings at home if nothing is changed any more. It leaves out what dice decide and what hangs on the quest, so no screen may
/// promise that: the quest's gold and wounds, moods between people, gifts, events.
/// </summary>
public static class Foreseeing
{
    /// <summary>For a screen: two weeks' worth of work, asked beside the game, where the last one stands until the new one is there.</summary>
    public static readonly Derived<TheGame, Forecast> ThisWeek = new("forecast", (reading, _) => reading.If(Order.AtHome(reading), after => new Forecast(after.Facts,
        after.Now.Everything().Select(what => new Outlook(what, after.Now.Held(what), after.Now.LastWeek(what))).ToSeq())));

    private static readonly Derived<TheGame, Seq<(Id<Unit> Unit, int Level)>> Levels = new("levels next week", (reading, _) => reading.If(Order.UntilSpiritsAreSet(reading), after =>
        after.Now.Company().Select(unit => (unit, after.Now.CarriedLevel(unit))).ToSeq()));

    /// <summary>Beside the game only: see <see cref="ThisWeek"/>.</summary>
    public static Forecast Forecast(this Reading reading) => reading.Get(ThisWeek);

    /// <summary>What Morale or Terror will carry after this week. It takes this week's for the lessons, which count on more only afterwards.</summary>
    public static Seq<(Id<Unit> Unit, int Level)> LevelsNextWeek(this Reading reading) => reading.Get(Levels);
}
