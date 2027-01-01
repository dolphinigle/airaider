using System.Text.Json;
using System.Text.Json.Serialization;
using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>What the pictures of the lands are and where they lie (media table places/lands; docs/design/land-and-sky.md).</summary>
internal sealed record LandTable(Dictionary<string, Land> Lands, [property: JsonPropertyName("gate_view")] GateLook GateView)
{
    public static LandTable Of(Tables tables) => tables.Read<LandTable>("places/lands");
}

/// <param name="Seasons">Its pictures, by season.</param>
/// <param name="Cutouts">What stands on a land of one ground: the same for all seasons, or a list for each.</param>
internal sealed record Land(Dictionary<string, LandFiles> Seasons, Dictionary<string, string>? Deep, [property: JsonPropertyName("deep_height")] float DeepHeight,
    JsonElement? Cutouts, [property: JsonPropertyName("ground_rows")] GroundRows? GroundRows, LandMist Mist)
{
    /// <summary>Back to front.</summary>
    public IEnumerable<Cutout> Standing(string season) => Cutouts switch
    {
        { ValueKind: JsonValueKind.Object } bySeason => Read(bySeason.GetProperty(season)),
        { ValueKind: JsonValueKind.Array } all => Read(all),
        _ => [],
    };

    private static IEnumerable<Cutout> Read(JsonElement all) => all.EnumerateArray().Select(one => Cutout.Of([.. one.EnumerateArray().Select(number => number.GetSingle())]));
}

/// <summary>What lies in the air between its layers on a clear day.</summary>
/// <param name="Strength">How much of what is behind it the thickest of it covers.</param>
internal sealed record LandMist(string Colour, float Strength);

/// <summary>The files of a land's pictures. It lies in layers, or is one ground with what stands on it.</summary>
/// <param name="Under">What goes on below a layer's painted edge, by the layer: from the top of a high fort one looks there.</param>
internal sealed record LandFiles(string? Front, string? Close, string? Middle, string? Far, string? Ground, string? Cutouts, Dictionary<string, UnderLayer>? Under);

/// <param name="Top">Its first row, in the land's units.</param>
internal sealed record UnderLayer(string File, float Top);

/// <param name="From">Where on the sheet, in its own points.</param>
/// <param name="At">Its corner on the land, in the land's units.</param>
/// <param name="Foot">The row of the ground it stands on.</param>
/// <param name="IsOnASlope">It stands on a slope near by, and moves with that.</param>
internal readonly record struct Cutout(Rect2 From, Vector2 At, float Foot, bool IsOnASlope)
{
    public static Cutout Of(float[] row) => new(new(row[0], row[1], row[2], row[3]), new(row[4], row[5]), row[6], row[7] != 0);
}

/// <summary>How far each row of a land of one ground moves with the fort: nothing at the horizon, more the nearer it is.</summary>
/// <param name="Sea">The horizon, and the row that moves half as far as the fort.</param>
/// <param name="Bend">Rows and their shares, where the land isn't flat.</param>
internal sealed record GroundRows(float[] Sea, float[][]? Bend)
{
    public const float Slope = .5f;
    /// <summary>The last painted row, from the picture's top.</summary>
    public const float Last = 792;
    private const float Most = .62f;

    public float ShareOf(float row)
    {
        if (Bend is not { Length: > 1 } bend) return Mathf.Clamp(Slope * (row - Sea[0]) / (Sea[1] - Sea[0]), 0, Most);
        row = Math.Clamp(row, bend[0][0], bend[^1][0]);
        int after = Math.Clamp(Array.FindIndex(bend, one => one[0] >= row) is var found and >= 0 ? found : bend.Length - 1, 1, bend.Length - 1);
        return Mathf.Clamp(Mathf.Remap(row, bend[after - 1][0], bend[after][0], bend[after - 1][1], bend[after][1]), 0, Most);
    }
}

/// <summary>The land seen through the Gate, pulled back so that one sees more than grass.</summary>
/// <param name="Size">Of each layer, against its size round the fort.</param>
/// <param name="LandLine">This row of the land meets the end of the Gate's floor.</param>
/// <param name="FloorEnds">Where that is on a page 941 high, by the Gate's tier.</param>
internal sealed record GateLook(Dictionary<string, float> Size, [property: JsonPropertyName("land_line")] float LandLine, [property: JsonPropertyName("floor_ends")] Dictionary<string, float> FloorEnds)
{
    /// <summary>The last tiers' Gates end as the last one that is drawn.</summary>
    public float FloorEndOf(int tier) => FloorEnds[Math.Min(tier, FloorEnds.Count).ToString(System.Globalization.CultureInfo.InvariantCulture)];
}

/// <summary>
/// How a land lies on the page. Each layer has its share: 1 moves and grows with the fort, 0 is the sky. All of it was laid out on a page of 1672 x 941.
/// </summary>
/// <param name="Rest">How many points of the page a unit of that page has.</param>
/// <param name="Zoom">How much nearer one is than at rest.</param>
/// <param name="Slide">How far the camera is from the fort's Gate, in the land's units.</param>
/// <param name="Line">This row of the land lies at <paramref name="Down"/> on the page at rest, whatever its size.</param>
/// <param name="Size">None: by zoom and share.</param>
/// <param name="Sunk">How far down the page the fort has moved from where it lies at rest: the land behind follows by its share, as it does sideways.</param>
internal readonly record struct LandPlace(float Across, float Down, float Rest, float Zoom, float Slide, float Line, float? Size = null, float Sunk = 0)
{
    /// <summary>A picture of a land is this many of the land's units wide, and its corner lies here.</summary>
    public const float Wide = 2332, Left = -325, Top = -47, PageWide = 1672, PageMiddle = PageWide / 2, PageHigh = 941;
    /// <summary>What is behind the fort grows no more from here on: the rows near the horizon would climb over each other.</summary>
    private const float NearestBehind = 3;

    public float ScaleOf(float share) => Rest * (Size ?? 1 + ((share < 1 ? Math.Min(Zoom, NearestBehind) : Zoom) - 1) * share);

    /// <param name="at">From the page's corner at rest, in the land's units.</param>
    public Vector2 Put(Vector2 at, float share) => new Vector2(Across, Down + Sunk * share) + ScaleOf(share) * (at - new Vector2(PageMiddle + Slide * share, Line));
}
