using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>A place in a room, in hundredths of its width and height: the middle, how high somebody of 190 cm is there, the line the feet stand on.</summary>
public readonly record struct Stand(float X, float Tall, float Down, bool IsMirrored);

/// <summary>The picture of a room, and where people and things stand in it.</summary>
/// <param name="Name">Without its season, as other tables call it.</param>
/// <param name="Open">The share of it that is see-through.</param>
public sealed record RoomPicture(string Name, string Key, string? Front, float Open, IReadOnlyList<Stand> People, Stand Decoration);

public sealed class RoomPictures(Tables tables)
{
    private sealed record Row(string Building, int Tier, bool Underground, float Open, string? Front, string[]? Seasons, float[][] People, float[] Decoration);

    /// <summary>Tiers 5 and 6 aren't drawn yet and show the fourth (point 2444).</summary>
    private const int HighestDrawn = 4;
    /// <summary>Where a decoration stands in a place without a building.</summary>
    private static readonly Stand Bare = new(29, 78, 90, IsMirrored: false);
    /// <summary>So much of a scaffold is see-through.</summary>
    private const float Scaffolding = .37f;
    private readonly Dictionary<string, Row> _rows = tables.Read<Dictionary<string, Row>>("places/fort/rooms");

    /// <summary>Two are newer than the drawings (v6-todo, "For the Holiday Room and the Mail Room"): until theirs are there they show one of the same kind.</summary>
    private static readonly Dictionary<string, string> Borrowed = new() { ["holiday-room"] = "inn", ["mail-room"] = "contracts-office" };

    public RoomPicture Of(Key<BuildingKind> building, int tier, bool isBelow, Key<Season> season)
    {
        string whose = Borrowed.GetValueOrDefault(building.Name, building.Name);
        // The mine and the port lie below the ground only, so their names don't say so.
        string plain = $"{whose}-t{Math.Min(tier, HighestDrawn)}", below = plain + "-below";
        string name = isBelow && _rows.ContainsKey(below) ? below : plain;
        Row row = _rows[name];
        string another = season.Name;
        string key = row.Seasons?.Contains(another) == true ? $"{name}-{another}" : name;
        return new(name, $"fort/rooms/{key}", row.Front is null ? null : $"fort/rooms/{name}-front", row.Open, [.. row.People.Select(Read)], Read(row.Decoration));
    }

    /// <summary>An open place where nothing stands yet: scaffolding above the ground, a dug room below, built as the Gate's tier builds (D-1103 points 4384, 4389).</summary>
    public static RoomPicture Site(int gateTier, bool isBelow)
    {
        string name = isBelow ? $"site-t{gateTier}-below" : $"site-t{gateTier}";
        return new(name, $"fort/rooms/{name}", null, isBelow ? 0 : Scaffolding, [], Bare);
    }

    private static Stand Read(float[] of) => new(of[0], of[1], of[2], of[3] == 1);
}
