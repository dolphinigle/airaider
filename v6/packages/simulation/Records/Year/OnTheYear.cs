using Misfits.Calendar;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Records;

/// <summary>Somebody on the year that is over: on all of it, or on what they won.</summary>
public sealed record YearRemark(Remark Remark)
{
    /// <summary>None: on the year as a whole.</summary>
    public Key<Award>? For { get; init; }
}

internal sealed record YearRemarks(Seq<YearRemark> All);

/// <summary>Who speaks on a year in the first paper after it, and on its page for good.</summary>
public static class OnTheYear
{
    /// <summary>The one on the whole year first, if anybody could.</summary>
    public static Seq<YearRemark> SaidOnTheYear(this Reading reading, int year) => reading.Row(RecordState.SaidOnYears.Table, year)?.All ?? [];

    /// <summary>The year whose end this week's paper tells of. None: another week, or the company's first.</summary>
    internal static int? YearBefore(this Reading reading, int week) => reading.WeekOfYear(week) == 1 && reading.Year(week) is > 1 and var year ? year - 1 : null;

    /// <param name="spoke">In this paper already: somebody else speaks on the whole year.</param>
    internal static void Say(Change change, Dice dice, int week, IReadOnlyCollection<Id<Unit>> spoke)
    {
        Reading now = change.Now;
        if (now.YearBefore(week) is not { } year) return;
        Seq<AwardGiven> won = now.AwardsOf(year);
        Key<Moment> whole = WasHard(now, week - now.WeeksInYear(), week - 1) ? now.The<RecordNumbers>().HardYear : now.The<RecordNumbers>().GoodYear;
        Id<Unit>[] could = [.. now.Company().Where(unit => May(unit, whole) && !spoke.Contains(unit) && !won.Any(one => one.To == unit))];
        List<YearRemark> all = could.Length == 0 ? [] : [new(now.Say(dice, dice.Pick(could), whole))];
        all.AddRange(from one in won let moment = now.Def(one.Award).Remark where May(one.To, moment) select new YearRemark(now.Say(dice, one.To, moment)) { For = one.Award });
        change.Put(RecordState.SaidOnYears, year, new(all.ToSeq()));

        bool May(Id<Unit> unit, Key<Moment> moment) => now.IsHere(unit) && now.Def(moment).Who.Contains(now.Unit(unit).Standing);
    }

    private static bool WasHard(Reading reading, int first, int last) => reading.InBrief(Math.Max(1, first)) is { } before && reading.InBrief(last) is { } after && after.Prestige < before.Prestige;
}
