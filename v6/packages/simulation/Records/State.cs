using Misfits.Core;
using Misfits.Units;

namespace Misfits.Records;

internal static class RecordState
{
    /// <summary>By the week in which it is told. It is never shortened but by what nobody can reach any more.</summary>
    public static readonly TablePen<int, Chapter> History = new("history", 1);
    public static readonly Pen<Firsts> Firsts = new("first-of-the-company", 1, new([], []));
    /// <summary>Only of the year that runs: at its end they become awards.</summary>
    public static readonly TablePen<Id<Unit>, DoneInYear> ThisYear = new("done-this-year", 1);
    public static readonly TablePen<int, AwardsGiven> Awards = new("awards", 1);
    public static readonly Pen<GoalsHere> Goals = new("goals", 1, new(Counting.NotYet, Followed: [], Called: [], Shown: [], Families: []));
    /// <summary>It begins with what the player did in earlier companies.</summary>
    public static readonly TablePen<Key<Goal>, StepsDone> Steps = new("goal-steps", 1);

    /// <summary>It waits for the next report and the next newspaper.</summary>
    public static readonly Pen<Heard> Heard = new("heard", 1, new([]));
    public static readonly Pen<ReportKept> Report = new("report", 1, new(Last: null));
    public static readonly TablePen<int, WeekInBrief> Weeks = new("weeks", 1);
    public static readonly TablePen<int, Paper> Papers = new("papers", 1);
    public static readonly TablePen<int, YearRemarks> SaidOnYears = new("said-on-years", 1);
    public static readonly TablePen<Key<News>, TimesTold> NewsTold = new("small-news-told", 1);
    public static readonly TablePen<Key<Engraving>, Printed> Engraved = new("engravings-printed", 1);
}
