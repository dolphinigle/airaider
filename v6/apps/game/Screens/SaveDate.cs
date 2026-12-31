using System.Globalization;
using Misfits.Core;

namespace Misfits.Game.Screens;

/// <summary>When a save was made, as one says it: today, yesterday, or the day.</summary>
internal static class SaveDate
{
    private static readonly Line[] Months =
    [
        Line.Of("saves/month/1"), Line.Of("saves/month/2"), Line.Of("saves/month/3"), Line.Of("saves/month/4"), Line.Of("saves/month/5"), Line.Of("saves/month/6"),
        Line.Of("saves/month/7"), Line.Of("saves/month/8"), Line.Of("saves/month/9"), Line.Of("saves/month/10"), Line.Of("saves/month/11"), Line.Of("saves/month/12"),
    ];

    public static Line Of(DateTimeOffset saved, TimeProvider clock)
    {
        DateTime at = TimeZoneInfo.ConvertTime(saved, clock.LocalTimeZone).DateTime, today = clock.GetLocalNow().Date;
        string time = at.ToString("HH:mm", CultureInfo.InvariantCulture);
        if (at.Date == today) return Line.Of("saves/today", ("time", time));
        if (at.Date == today.AddDays(-1)) return Line.Of("saves/yesterday", ("time", time));
        (string Slot, Said Said)[] with = [("day", $"{at.Day}"), ("month", Months[at.Month - 1]), ("year", $"{at.Year}"), ("time", time)];
        return at.Year == today.Year ? Line.Of("saves/on-day", with) : Line.Of("saves/in-year", with);
    }
}
