using Misfits.Core;

namespace Misfits.Game.Fort;

public enum Season { Spring, Summer, Autumn, Winter }

/// <summary>Where a room stands: its column, and its storey: 0 on the ground, 1 above it, -1 the first cellar.</summary>
public readonly record struct Place(int Column, int Storey);

/// <summary>What the picture of the fort shows. Where it comes from is no business of the picture's: until Fort has its rules (3.15) it is made by hand.</summary>
/// <param name="GateTier">The whole front follows it (point 1838).</param>
/// <param name="Land">Its folder among the lands: "forest".</param>
/// <param name="HasSnow">Snow lies on the roofs: in winter, where it falls at all.</param>
public sealed record FortView(int GateTier, string Land, Season Season, bool HasSnow, Seq<RoomView> Rooms, Seq<WalkerView> Walkers, FlagView Flag);

/// <param name="Building">Its key: "hunter-s-lodge".</param>
/// <param name="People">Those who work or rest in it now, five at most.</param>
/// <param name="Decoration">What stands in its one place for a decoration.</param>
public sealed record RoomView(Place Place, string Building, Line Name, int Tier, Seq<FigureView> People, string? Decoration = null);

/// <param name="Look">Whose drawings: "orc-man/cooking-2".</param>
/// <param name="Pose">Which of the sheet: "work", "leisure", "rest" ...</param>
public sealed record FigureView(string Look, string Pose);

/// <summary>Somebody on the way along a walkway.</summary>
/// <param name="Across">How far along that room, 0 to 1.</param>
public sealed record WalkerView(FigureView Person, Place Place, float Across, bool GoesLeft);

/// <summary>The company's flag, as it was chosen when the company was founded (docs/design/flag-art.md).</summary>
/// <param name="Size">The emblem's size in hundredths of the usual one.</param>
public sealed record FlagView(string Pattern, string Emblem, string Cloth, string Second, string EmblemColour, int Size);
