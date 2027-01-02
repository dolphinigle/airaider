using Misfits.Core;
using Misfits.Quests;

namespace Misfits.Views;

public static class Grounds
{
    /// <summary>How steps sound there in this weather. Snow lies on every ground under the open sky but on water, and rain makes earth mud.</summary>
    public static string? StepIn(this Room room, Key<Weather> weather) => (room.Step, room.Cover, weather.Name) switch
    {
        (null, _, _) => null,
        (not "step-water", Cover.Outdoors, "snowfall" or "blizzard") => "step-snow",
        ("step-dirt", Cover.Outdoors, "rain" or "downpour" or "storm") => "step-mud",
        var (own, _, _) => own,
    };
}
