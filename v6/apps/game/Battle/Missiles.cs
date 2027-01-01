using Godot;

namespace Misfits.Game.Battle;

/// <summary>What is thrown by hand, drawn with a few strokes: it crosses the stage in a third of a second. In centimetres, lying to the right, round its middle.</summary>
internal static class Missiles
{
    private static readonly Color Ink = new("#1a1210"), Steel = new("#c9ccd0"), Dull = new("#8b8f96"), Wood = new("#8a5a34"), Stone = new("#8d8478"), Glass = new("#7fb59a"), Cork = new("#c59a63"), Iron = new("#3c3a40"), Spark = new("#ffb648"), Paper = new("#f3ead6");

    /// <param name="Colour">None: the one the sheet names.</param>
    private sealed record Part(Color? Colour, Vector2[] Corners);

    private static readonly Dictionary<string, Part[]> Of = new()
    {
        ["axe"] = [new(Wood, Box(-24, -1.8f, 22, 1.8f)), new(Steel, [new(9, -2), new(7, -14), new(15, -17), new(23, -13), new(20, -2)]), new(Dull, [new(10, 2), new(12, 7), new(18, 7), new(19, 2)])],
        ["knife"] = [new(Wood, Box(-15, -2, -3, 2)), new(Steel, [new(-3, -3), new(12, -2), new(19, 0), new(12, 2), new(-3, 3)])],
        ["stone"] = [new(Stone, [new(-9, -4), new(-3, -9), new(7, -7), new(10, 1), new(4, 8), new(-6, 7)])],
        ["thing"] = [new(null, [new(-9, -6), new(1, -9), new(9, -5), new(8, 6), new(-2, 9), new(-9, 4)])],
        ["bottle"] = [new(Glass, [new(-11, -6), new(4, -6), new(8, -2.4f), new(14, -2.4f), new(14, 2.4f), new(8, 2.4f), new(4, 6), new(-11, 6)]), new(Cork, Box(14, -2, 17, 2))],
        ["bomb"] = [new(Iron, Round(10, 10)), new(Wood, Box(9, -1.5f, 15, 1.5f)), new(Spark, Round(3, 3, 17))],
        ["disc"] = [new(null, Round(15, 15)), new(Dull, Round(5, 5))],
        ["star"] = [new(Steel, [.. Enumerable.Range(0, 8).Select(corner => Vector2.FromAngle(corner * Mathf.Pi / 4) * (corner % 2 == 0 ? 12 : 4))])],
        ["card"] = [new(Paper, Box(-8, -5.5f, 8, 5.5f))],
    };

    /// <param name="own">What the sheet says it is coloured.</param>
    public static void Draw(CanvasItem on, string what, float centimetre, Color own)
    {
        Part[] parts = Of.GetValueOrDefault(what) ?? Of["thing"];
        Vector2[][] shapes = [.. parts.Select(part => part.Corners.Select(corner => corner * centimetre).ToArray())];
        // First all outlines, so that no part has a line across another.
        foreach (Vector2[] shape in shapes) on.DrawPolyline([.. shape, shape[0], shape[1]], Ink, 3.4f * centimetre, antialiased: true);
        foreach ((Part part, Vector2[] shape) in parts.Zip(shapes)) on.DrawColoredPolygon(shape, part.Colour ?? own);
    }

    private static Vector2[] Box(float left, float top, float right, float bottom) => [new(left, top), new(right, top), new(right, bottom), new(left, bottom)];

    private static Vector2[] Round(float wide, float high, float at = 0) => [.. Enumerable.Range(0, 16).Select(corner => new Vector2(MathF.Cos(corner * MathF.Tau / 16) * wide + at, MathF.Sin(corner * MathF.Tau / 16) * high))];
}
