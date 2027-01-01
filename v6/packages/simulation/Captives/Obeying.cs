using Misfits.Core;
using Misfits.Fort;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Captives;

/// <summary>Somebody in the row of those who are trained.</summary>
/// <param name="Left">Work until they obey.</param>
/// <param name="ThisWeek">What they get of it now.</param>
/// <param name="Weeks">Until they obey, with this one. None while nobody works on it.</param>
public sealed record InTraining(Id<Unit> Captive, Amount Left, Amount ThisWeek, int? Weeks);

public enum NotTrained { No, Obeys, Marked, Converting, OnTheRun }

/// <summary>Somebody waits in the row to be trained.</summary>
public sealed record TrainsAnybody : Condition;

/// <param name="By">Below nothing, and they have less.</param>
public sealed record MovesObedience(Role<Id<Unit>> Who, Amount By) : Effect;

/// <summary>Captives learn to obey, one after another. Only who obeys is sold.</summary>
public static class Obeying
{
    private static readonly Derived<TheGame, Seq<InTraining>> Row = new("captives in training", (reading, _) => Along(reading, WorkNow(reading)));

    public static Amount ObedienceOf(this Reading reading, Id<Unit> captive) => reading.Row(CaptiveState.Captivity.Table, captive)?.Obedience ?? Amount.Zero;

    /// <summary>The work it takes until they obey. It grows with their star, and what was done stays done.</summary>
    public static Amount ObedienceNeeded(this Reading reading, Id<Unit> captive) => reading.PriceOf(captive) * reading.The<CaptiveNumbers>().WorkForGold;

    public static bool IsTrained(this Reading reading, Id<Unit> captive) => reading.ObedienceOf(captive) >= reading.ObedienceNeeded(captive);

    public static Mark MarkOf(this Reading reading, Id<Unit> captive) => reading.Row(CaptiveState.Captivity.Table, captive)?.Mark ?? Mark.Train;

    public static bool IsPutFirst(this Reading reading, Id<Unit> captive) => reading.First().ForPlayer.Contains(captive);

    public static bool IsForBuyer(this Reading reading, Id<Unit> captive) => reading.First().ForBuyers.Contains(captive);

    /// <summary>In the order the work reaches them. What one doesn't need goes on to the next in the same week.</summary>
    public static Seq<InTraining> TrainingRow(this Reading reading) => reading.Get(Row);

    public static NotTrained WhyNotTrained(this Reading reading, Id<Unit> captive) => reading.IsTrained(captive) ? NotTrained.Obeys
        : reading.IsOnTheRun(captive) ? NotTrained.OnTheRun
        : reading.LessonOf(captive) is not null ? NotTrained.Converting
        : reading.MarkOf(captive) == Mark.DontTrain ? NotTrained.Marked : NotTrained.No;

    /// <summary>If they were the next. Nothing left to do: none. Nobody works on it: nothing.</summary>
    public static int? WeeksIfFirst(this Reading reading, Id<Unit> captive) => WeeksFor(Left(reading, captive), WorkNow(reading));

    /// <summary>Somebody has asked for them.</summary>
    /// <param name="place">Among all who are asked for, from 0.</param>
    public static void TrainForBuyer(this Change change, Id<Unit> captive, int place)
    {
        WantTrained(change, captive);
        FirstInRow first = change.Now.First();
        List<Id<Unit>> buyers = [.. first.ForBuyers.Where(one => one != captive)];
        buyers.Insert(Math.Min(place, buyers.Count), captive);
        change.PutFirst(first with { ForBuyers = buyers.ToSeq() });
    }

    public static void StopForBuyer(this Change change, Id<Unit> captive) => change.PutFirst(change.Now.First() is var first ? first with { ForBuyers = first.ForBuyers.Where(one => one != captive).ToSeq() } : FirstInRow.Nobody);

    /// <summary>More of it or less, never under nothing nor over what they need.</summary>
    public static void MoveObedience(this Change change, Id<Unit> captive, Amount by)
    {
        Captivity was = change.Now.Row(CaptiveState.Captivity.Table, captive) ?? throw new InvalidOperationException($"{captive} is no captive.");
        Amount needed = change.Now.ObedienceNeeded(captive), wanted = was.Obedience + by;
        // Who has more than they need keeps it: an item may still raise their star.
        Amount most = was.Obedience > needed ? was.Obedience : needed, now = wanted < Amount.Zero ? Amount.Zero : wanted > most ? most : wanted;
        if (now == was.Obedience) return;
        change.Put(CaptiveState.Captivity, captive, was with { Obedience = now });
        change.Tell(new ObedienceMoved(captive, now - was.Obedience));
        if (was.Obedience < needed && now >= needed) change.Tell(new CaptiveTrained(captive));
    }

    internal static FirstInRow First(this Reading reading) => reading.Of(CaptiveState.First.Part);

    internal static FirstInRow Without(this FirstInRow first, Id<Unit> unit) => new(first.ForBuyers.Where(one => one != unit).ToSeq(), first.ForPlayer.Where(one => one != unit).ToSeq());

    internal static void PutFirst(this Change change, FirstInRow first)
    {
        if (first != change.Now.First()) change.Set(CaptiveState.First, first);
    }

    /// <summary>The week's work goes down the row.</summary>
    internal static void Train(Change change)
    {
        Amount work = change.Now.Able<TrainsCaptives>().Aggregate(Amount.Zero, (sum, place) => sum + change.Now.Output(place.Building.Kind));
        foreach (InTraining one in Along(change.Now, work)) change.MoveObedience(one.Captive, one.ThisWeek);
    }

    internal static void Add(Registry to)
    {
        to.Command<SetMark>((reading, set) => reading.WhyNotCaptive(set.Captive), (change, set) => change.Put(CaptiveState.Captivity, set.Captive, change.Now.Row(CaptiveState.Captivity.Table, set.Captive)! with { Mark = set.Mark }));
        to.Command<TrainFirst>(
            (reading, first) => reading.WhyNotCaptive(first.Captive) ?? reading.WhyNotTrained(first.Captive) switch
            {
                NotTrained.Obeys => Refusal.Because("captives/obeys", ("who", new Somebody(first.Captive))),
                NotTrained.Converting => Refusal.Because("training/in-a-lesson", ("who", new Somebody(first.Captive))),
                _ => null,
            },
            (change, put) =>
            {
                FirstInRow first = change.Now.First();
                if (first.ForPlayer.Contains(put.Captive))
                {
                    change.PutFirst(first with { ForPlayer = first.ForPlayer.Where(one => one != put.Captive).ToSeq() });
                    return;
                }
                WantTrained(change, put.Captive);
                change.PutFirst(first with { ForPlayer = [put.Captive, .. first.ForPlayer] });
            });
        to.Offer<Id<Unit>>((reading, unit) => reading.Unit(unit).Standing != Standing.Captive ? []
            : [.. Enum.GetValues<Mark>().Where(mark => mark != reading.MarkOf(unit)).Select(mark => new SetMark(unit, mark)), new TrainFirst(unit)]);
        to.Condition<TrainsAnybody>((reading, _, _) => InOrder(reading).Any());
        to.Effect<MovesObedience>((change, move, cast, _) => change.MoveObedience(cast.Who(move.Who), move.By));
    }

    /// <summary>Who is to be trained before others isn't left out any more.</summary>
    private static void WantTrained(Change change, Id<Unit> captive)
    {
        if (change.Now.Row(CaptiveState.Captivity.Table, captive) is { Mark: Mark.DontTrain } was) change.Put(CaptiveState.Captivity, captive, was with { Mark = Mark.Train });
    }

    private static Amount WorkNow(Reading reading) => reading.Able<TrainsCaptives>().Aggregate(Amount.Zero, (sum, place) => sum + reading.TurnOf(place.Building.Kind)!.Output);

    private static Amount Left(Reading reading, Id<Unit> captive) => reading.ObedienceNeeded(captive) - reading.ObedienceOf(captive) is var left && left > Amount.Zero ? left : Amount.Zero;

    /// <summary>Who is asked for, whom the player puts first, then who has the least left: nobody who is nearly done waits for somebody new.</summary>
    private static IEnumerable<Id<Unit>> InOrder(Reading reading)
    {
        FirstInRow first = reading.First();
        return first.ForBuyers.Concat(first.ForPlayer)
            .Concat(reading.Captives().OrderBy(one => Left(reading, one)).ThenBy(reading.PriceOf).ThenBy(one => reading.Unit(one).StandingSince).ThenBy(one => one))
            .Distinct().Where(one => reading.WhyNotTrained(one) == NotTrained.No);
    }

    private static Seq<InTraining> Along(Reading reading, Amount work)
    {
        List<InTraining> row = [];
        Amount before = Amount.Zero;
        foreach (Id<Unit> captive in InOrder(reading))
        {
            Amount left = Left(reading, captive), free = work - before;
            before += left;
            row.Add(new(captive, left, free <= Amount.Zero ? Amount.Zero : free < left ? free : left, WeeksFor(before, work)));
        }
        return row.ToSeq();
    }

    private static int? WeeksFor(Amount left, Amount work) => left <= Amount.Zero ? 0 : work <= Amount.Zero ? null : (int)((left.Hundredths + work.Hundredths - 1) / work.Hundredths);
}
