using Misfits.Core;

namespace Misfits.Calendar;

/// <summary>Which week and season it is. It knows nothing of what a season does.</summary>
public sealed class CalendarModule : Module
{
    public override void Add(Registry to) => to.Content<Season>("calendar/seasons");
}
