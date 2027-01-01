using Misfits.Core;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>A chapter of a watched quest.</summary>
internal abstract record Chapter
{
    /// <param name="Behind">What lies behind its last foes, in the same room.</param>
    public sealed record At(StopView Stop, TreasureStop? Behind) : Chapter;
    public sealed record Home : Chapter;
}

/// <summary>In which order a quest is watched.</summary>
internal static class Course
{
    public static Seq<Chapter> Of(QuestShow show) => [.. show.Stops.Where(stop => stop is not TreasureStop).Select(stop => new Chapter.At(stop, show.Stops.ElementAtOrDefault(stop.Number + 1) as TreasureStop)), new Chapter.Home()];

    /// <summary>The pictures it can't begin without.</summary>
    public static IEnumerable<string> PicturesOf(Chapter chapter, PlayTools tools) => chapter is not Chapter.At { Stop: var stop, Behind: var behind } ? [] :
    [
        tools.PlaceOf(stop.Where).Picture,
        .. SheetsOf(chapter).Select(sheet => $"figures/{sheet}"),
        .. stop is FightStop fight ? fight.Foes.Where(foe => foe.Rank == Fight.Rank.Boss).Select(foe => $"enemies/{foe.Drawn.Name}") : [],
        .. stop is CheckStop { Curio: { } curio } ? new[] { $"curios/{curio}/before", $"curios/{curio}/after" } : [],
        .. stop is CheckStop ? Checks.CheckPieces.All : [],
        .. behind is null ? [] : Treasure.PicturesOf(behind),
    ];

    /// <summary>Whoever stands there besides the squad.</summary>
    public static IEnumerable<string> SheetsOf(Chapter chapter) => chapter is Chapter.At { Stop: FightStop fight } ? fight.Foes.Select(foe => $"enemies/{foe.Drawn.Name}") : [];
}
