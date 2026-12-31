using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>A place in a room, in hundredths of its width and height: the middle, how high somebody of 190 cm is there, the line the feet stand on.</summary>
public readonly record struct Spot(float X, float Tall, float Down, bool IsMirrored);

/// <summary>The picture of a room, and where people and things stand in it.</summary>
/// <param name="Open">The share of it that is see-through.</param>
public sealed record RoomPicture(string Key, string? Front, float Open, IReadOnlyList<Spot> People, Spot Decoration);

public sealed class RoomPictures(Tables tables)
{
    private sealed record Row(string Building, int Tier, bool Underground, float Open, string? Front, string[]? Seasons, float[][] People, float[] Decoration);

    /// <summary>Tiers 5 and 6 aren't drawn yet and show the fourth (point 2444).</summary>
    private const int HighestDrawn = 4;
    private readonly Dictionary<string, Row> _rows = tables.Read<Dictionary<string, Row>>("places/fort/rooms");

    public RoomPicture Of(RoomView room, Season season) => Of(room.Building, room.Tier, room.Place.Storey < 0, season);

    public RoomPicture Of(string building, int tier, bool isBelow, Season season)
    {
        // The mine and the port lie below the ground only, so their names don't say so.
        string plain = $"{building}-t{Math.Min(tier, HighestDrawn)}", below = plain + "-below";
        string name = isBelow && _rows.ContainsKey(below) ? below : plain;
        Row row = _rows[name];
        string another = season.ToString().ToLowerInvariant();
        string key = row.Seasons?.Contains(another) == true ? $"{name}-{another}" : name;
        return new($"fort/rooms/{key}", row.Front is null ? null : $"fort/rooms/{name}-front", row.Open, [.. row.People.Select(Read)], Read(row.Decoration));
    }

    private static Spot Read(float[] of) => new(of[0], of[1], of[2], of[3] == 1);
}
