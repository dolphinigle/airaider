using Misfits.Calendar;
using Misfits.Core;
using Misfits.Work;
namespace Misfits.Week;

public sealed record EndWeek : Command;

/// <summary>The order of a week. It stands here and nowhere else.</summary>
public sealed class WeekModule : Module
{
    /// <summary>What happens at home. Without dice, so the player may see it beforehand.</summary>
    private static readonly Action<Change>[] AtHome = [WorkModule.Run];
    private static readonly Action<Change>[] Order = [.. AtHome, CalendarModule.Turn];

    /// <summary>What this week will make, by the very steps that will make it.</summary>
    public static readonly Derived<int, Seq<Made>> Forecast = new("forecast", (r, _) => r.Rules.If(r, AtHome, x => new Seq<Made>(x.Facts.OfType<Made>())));

    public override void Add(Registry to) => to.Command<EndWeek>((_, _) => null, (x, _) => { foreach (var step in Order) x.Step(step); });
}
