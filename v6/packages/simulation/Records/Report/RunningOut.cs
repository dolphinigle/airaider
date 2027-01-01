using Misfits.Core;
using Misfits.Stock;

namespace Misfits.Records;

/// <param name="Weeks">So many it still lasts, the one in which it ends included. None left: 0.</param>
public sealed record RunsOut(Key<Good> Good, int Weeks);

public static class RunningOut
{
    /// <summary>What is soon gone at the pace of the week that ended, the first to go first. Why, its page of the book says.</summary>
    public static Seq<RunsOut> SoonGone(this Reading reading)
    {
        int within = reading.The<RecordNumbers>().GoneWithinWeeks;
        return (from good in reading.Defs<Good>()
                let last = reading.LastWeek(Holdings.Of(good.Key))
                let less = last.Used - last.Made
                let held = reading.Held(Holdings.Of(good.Key))
                where less > Amount.Zero && held <= less * within
                let weeks = (int)((held.Hundredths + less.Hundredths - 1) / less.Hundredths)
                orderby weeks
                select new RunsOut(good.Key, weeks)).ToSeq();
    }
}
