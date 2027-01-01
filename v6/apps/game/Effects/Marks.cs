using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Effects;

/// <summary>What moves on a picture, as the marks beside it say (docs/design/particles.md section 8).</summary>
internal static class Marks
{
    /// <summary>As it stands in the file: middle and size in shares of the picture.</summary>
    internal sealed record Mark(string Kind, float X, float Y, float W, float H, float[]? Start, string? Color, int? Strength, string? When, string? Light, string? Layer);
    private sealed record Room(Mark[] Effects);
    private sealed record Rooms(Dictionary<string, Room?> rooms);

    /// <param name="table">"places/fort/effects" or "places/quests/effects".</param>
    /// <param name="room">The name of its picture, without its folder.</param>
    public static IReadOnlyList<Mark> Of(Tables tables, string table, string room) => tables.Read<Rooms>(table).rooms.GetValueOrDefault(room)?.Effects ?? [];

    /// <param name="lies">Where the picture lies.</param>
    /// <param name="isWorking">Somebody is at work there, so what only then burns burns.</param>
    public static IEnumerable<Effect> On(Picture picture, Rect2 lies, float centimetre, IEnumerable<Mark> marks, bool isWorking) =>
        from mark in marks
        where mark.When is null or "always" || mark.When == "works" && isWorking
        let size = new Vector2(mark.W, mark.H) * lies.Size
        select new Effect(mark.Kind, new(lies.Position + new Vector2(mark.X, mark.Y) * lies.Size - size / 2, size), centimetre)
        {
            Start = mark.Start is [var x, var y] ? lies.Position + new Vector2(x, y) * lies.Size : null,
            Colour = mark.Color is null ? null : new Color(mark.Color),
            Strength = (Strength)(mark.Strength ?? (int)Strength.Normal),
            Glows = mark.Light switch { "breathe" => Glows.Breathes, "steady" => Glows.Steady, _ => Glows.Flickers },
            IsLongThere = true,
            On = new(picture, lies),
        };
}
