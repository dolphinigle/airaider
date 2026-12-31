using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Needs;

/// <param name="Points">Of Morale or Terror, now.</param>
/// <param name="WeeksLeft">With this one. None: it stays until it is ended.</param>
public sealed record MoodNow(Key<MoodKind> Kind, Amount Points, int? WeeksLeft);

/// <summary>What weighs on somebody or lifts them for a while. It fades evenly.</summary>
public static class MoodsOf
{
    public static Seq<MoodNow> MoodsNow(this Reading reading, Id<Unit> unit) => (reading.Row(NeedState.Moods.Table, unit)?.All ?? [])
        .Select(mood => new MoodNow(mood.Kind, PointsOf(reading, unit, mood), mood.Weeks == 0 ? null : WeeksLeft(reading, mood)))
        .Where(mood => mood.Points != Amount.Zero).ToSeq();

    /// <summary>It takes the place of one of the same kind.</summary>
    /// <param name="points">In place of the kind's own.</param>
    /// <param name="weeks">In place of the kind's own.</param>
    public static void GiveMood(this Change change, Id<Unit> unit, Key<MoodKind> kind, Amount? points = null, int? weeks = null)
    {
        MoodKind what = change.Now.Def(kind);
        Mood mood = new(kind, points ?? what.Always ?? Amount.Of(what.Points), change.Now.Week(), weeks ?? what.Weeks);
        change.Put(NeedState.Moods, unit, new([.. Others(change.Now, unit, kind), mood]));
    }

    public static void EndMood(this Change change, Id<Unit> unit, Key<MoodKind> kind) => Keep(change, unit, Others(change.Now, unit, kind));

    /// <summary>It is over so many weeks later, or sooner. Meanwhile it never weighs more than at first.</summary>
    public static void MoveMood(this Change change, Id<Unit> unit, Key<MoodKind> kind, int weeks)
    {
        if (change.Now.Row(NeedState.Moods.Table, unit)?.All.FirstOrDefault(mood => mood.Kind == kind) is { Weeks: > 0 } was)
            Keep(change, unit, [.. Others(change.Now, unit, kind), was with { Week = was.Week + weeks }]);
    }

    /// <summary>Those of which nothing is left next week.</summary>
    internal static void EndFaded(Change change)
    {
        foreach ((Id<Unit> unit, Moods moods) in change.Now.Of(NeedState.Moods.Table))
            if (moods.All.Any(mood => IsOver(change.Now, mood))) Keep(change, unit, moods.All.Where(mood => !IsOver(change.Now, mood)));

        static bool IsOver(Reading reading, Mood mood) => mood.Weeks > 0 && WeeksLeft(reading, mood) <= 1;
    }

    private static void Keep(Change change, Id<Unit> unit, IEnumerable<Mood> moods)
    {
        Seq<Mood> kept = moods.ToSeq();
        if (kept.Count == 0) change.Drop(NeedState.Moods, unit);
        else change.Put(NeedState.Moods, unit, new(kept));
    }

    private static IEnumerable<Mood> Others(Reading reading, Id<Unit> unit, Key<MoodKind> kind) => (reading.Row(NeedState.Moods.Table, unit)?.All ?? []).Where(mood => mood.Kind != kind);

    private static int WeeksLeft(Reading reading, Mood mood) => mood.Week + mood.Weeks - reading.Week();

    /// <summary>In whole points, and never less than one as long as anything is left of it.</summary>
    private static Amount PointsOf(Reading reading, Id<Unit> unit, Mood mood)
    {
        (int left, int of) = mood.Weeks == 0 ? (1, 1) : (Math.Min(WeeksLeft(reading, mood), mood.Weeks), mood.Weeks);
        if (left <= 0 || mood.Points == Amount.Zero) return Amount.Zero;
        Amount size = reading.Def(mood.Kind).Always is not null ? mood.Points
            : mood.Points * (reading.NeededFor(reading.Unit(unit).Standing, reading.LevelOf(unit)).AsShare() * reading.The<NeedNumbers>().MoodShare);
        long whole = Rounding.Divide((Int128)Math.Abs(size.Hundredths) * left, (Int128)Amount.Of(1).Hundredths * of);
        return Amount.Of(Math.Sign(mood.Points.Hundredths) * Math.Max(1, whole));
    }
}
