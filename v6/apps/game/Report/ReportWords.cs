using Misfits.Content;
using Misfits.Core;
using Misfits.Views;

namespace Misfits.Game.Report;

/// <summary>What they say in the report, found on the disk. Whoever has no line for it is silent.</summary>
internal sealed record ReportWords(IReadOnlyDictionary<SaidBeside, (RemarkView By, SpokenLine Line)> All)
{
    public (RemarkView By, SpokenLine Line)? At(SaidBeside where) => All.TryGetValue(where, out (RemarkView, SpokenLine) says) ? says : null;

    /// <summary>Asks the game now who says it. What comes back reads, on whichever thread.</summary>
    public static Func<ReportWords> Of(Reading reading, WeekReportView report, PeopleWords people)
    {
        var said = report.Says.Select(says => (says.Beside, By: says.Says, Words: people.SaidFor(reading, says.Says.Remark))).ToArray();
        return () => new((from remark in said let found = remark.Words() where found is not null select (remark.Beside, (remark.By, found))).ToDictionary());
    }
}
