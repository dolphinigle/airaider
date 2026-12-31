using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>How large each decoration stands in a room, beside a person as the pictures were made for.</summary>
internal sealed class DecorationSizes(Tables tables)
{
    private sealed record Row(float[]? InRoom);

    private readonly Dictionary<string, Row> _rows = tables.Read<Dictionary<string, Row>>("places/decorations");

    public Vector2 SizeOf(string key) => _rows[key].InRoom is [var wide, var high] ? new(wide, high) : throw new ArgumentException($"{key} doesn't stand in a room.");
}
