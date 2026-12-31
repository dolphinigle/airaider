using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>What the picture of the fort shows.</summary>
/// <param name="GateTier">The whole front follows it (point 1838).</param>
/// <param name="Land">Its folder among the lands: "forest".</param>
/// <param name="HasSnow">Snow lies on the roofs.</param>
public sealed record FortView(int GateTier, string Land, Key<Season> Season, bool HasSnow, Seq<RoomView> Rooms, Seq<StairView> Stairs, FlagView Flag);

/// <summary>An open place.</summary>
/// <param name="Building">None: nothing is built there yet.</param>
/// <param name="ComeBy">Who comes here on a break.</param>
/// <param name="Decoration">What stands in it.</param>
/// <param name="OnTheWall">What stands before the wall between it and the next to the right.</param>
public sealed record RoomView(Spot Where, Key<BuildingKind>? Building, Line? Name, int Tier, Seq<ResidentView> People, Seq<Standing> ComeBy, StandingDecoration? Decoration, StandingDecoration? OnTheWall)
{
    /// <summary>What its decorations sound like, by the names of the sound table.</summary>
    public Seq<string> Heard { get; init; } = [];
}

/// <param name="Along">Its middle, in places from the left end of the fort.</param>
public sealed record StairView(int Floor, Amount Along);

/// <summary>The company's flag, as it was chosen when the company was founded (docs/design/flag-art.md).</summary>
/// <param name="Size">The emblem's size in hundredths of the usual one.</param>
public sealed record FlagView(string Pattern, string Emblem, string Cloth, string Second, string EmblemColour, int Size);

public static class FortShown
{
    private static readonly Key<BuildingKind> Gate = new("gate");
    private static readonly Key<Season> Winter = new("winter");

    // Until a company is founded with its own land and flag (NewGame, 7.1), every one has these.
    private const string Land = "forest";
    private static readonly FlagView Flag = new("sun-rays", "lark", "#2f6fc0", "#f0b52c", "#f7f2e6", 100);

    private static readonly Derived<Spot, RoomView> One = new("a room as it is seen", (reading, where) => new(where, reading.BuildingAt(where), reading.BuildingAt(where) is { } building ? reading.BuildingName(building) : null,
        reading.BuildingAt(where) is { } kind ? reading.Standing(kind)!.Tier : 1, reading.InRoom(where), reading.BuildingAt(where) is { } here ? reading.WhoComesBy(here) : [], reading.DecorationAt(new(where, IsWall: false)), reading.DecorationAt(new(where, IsWall: true)))
    {
        Heard = new[] { reading.DecorationAt(new(where, IsWall: false)), reading.DecorationAt(new(where, IsWall: true)) }.OfType<StandingDecoration>().Select(one => reading.Def(one.Decoration).Heard).OfType<string>().ToSeq(),
    });

    private static readonly Derived<TheGame, FortView> Whole = new("the fort as it is seen", (reading, _) =>
    {
        Key<Season> season = reading.SeasonOf(reading.Week()).Key;
        Seq<Spot> open = reading.OpenPlaces();
        return new(reading.Standing(Gate)?.Tier ?? 1, Land, season, season == Winter, open.Select(where => reading.Get(One, where)).ToSeq(),
            open.Select(where => where.Floor).Distinct().Select(floor => (Floor: floor, Along: reading.StairFrom(floor))).Where(stair => stair.Along is not null).Select(stair => new StairView(stair.Floor, stair.Along!.Value)).ToSeq(), Flag);
    });

    public static FortView FortView(this Reading reading) => reading.Get(Whole);
}
