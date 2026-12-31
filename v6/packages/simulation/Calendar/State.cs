using Misfits.Core;

namespace Misfits.Calendar;

/// <param name="Week">1 for the first week of the company. Everything is counted from it.</param>
/// <param name="StartsAt">The week of the year in which that first one fell. It never changes in a running game.</param>
internal sealed record Date(int Week, int StartsAt)
{
    public static readonly Pen<Date> Pen = new("date", 1, new(Week: 1, StartsAt: 1));
}
