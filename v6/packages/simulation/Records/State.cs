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
}
