using System.Globalization;
using System.Text.RegularExpressions;
using Godot;

namespace Misfits.Game.Map;

/// <summary>The outlines on the world's map: "M1000 547L994 550Z", in points of its grid of 1600 x 900. One may have several pieces.</summary>
internal static partial class MapPaths
{
    /// <summary>The grid on which everything on the map lies.</summary>
    public const float GridWide = 1600, GridHigh = 900;

    public static IReadOnlyList<Vector2[]> Of(string outline) =>
        [.. outline.Split('M', StringSplitOptions.RemoveEmptyEntries).Select(piece => Number().Matches(piece).Select(one => float.Parse(one.Value, CultureInfo.InvariantCulture)).Chunk(2).Select(point => new Vector2(point[0], point[1])).ToArray())];

    [GeneratedRegex(@"-?\d+(\.\d+)?")]
    private static partial Regex Number();
}
