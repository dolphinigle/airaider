using Misfits.Core;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>A chapter of a watched quest.</summary>
internal abstract record Chapter
{
    public sealed record Leaving : Chapter;
    /// <param name="Before">The stop before it.</param>
    public sealed record At(StopView Stop, StopView? Before) : Chapter;
    public sealed record Home : Chapter;
}

/// <summary>In which order a quest is watched.</summary>
internal static class Course
{
    public static Seq<Chapter> Of(QuestShow show) => [new Chapter.Leaving(), .. show.Stops.AsEnumerable().Select((stop, number) => new Chapter.At(stop, number == 0 ? null : show.Stops[number - 1])), new Chapter.Home()];

    /// <summary>The pictures it can't begin without.</summary>
    public static IEnumerable<string> PicturesOf(Chapter chapter, PlayTools tools) => chapter is not Chapter.At { Stop: var stop } ? [] :
    [
        tools.PlaceOf(stop.Where).Picture,
        .. SheetsOf(chapter).Select(sheet => $"figures/{sheet}"),
        .. stop is FightStop ? new[] { "quest-ui/sword-red", "quest-ui/sword-blue", "quest-ui/clash", "quest-ui/ribbon" } : [],
        .. stop is FightStop fight ? fight.Foes.Where(foe => foe.Rank == Fight.Rank.Boss).Select(foe => $"enemies/{foe.Drawn.Name}") : [],
        .. stop is CheckStop { Curio: { } curio } ? new[] { $"curios/{curio}/before", $"curios/{curio}/after" } : [],
    ];

    /// <summary>Whoever stands there besides the squad.</summary>
    public static IEnumerable<string> SheetsOf(Chapter chapter) => chapter is Chapter.At { Stop: FightStop fight } ? fight.Foes.Select(foe => $"enemies/{foe.Drawn.Name}") : [];
}
