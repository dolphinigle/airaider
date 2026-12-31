using System.Runtime.InteropServices;

namespace Misfits.Game.Pictures;

/// <summary>Work on the plain points of a picture, four bytes each: red, green, blue, and how solid it is.</summary>
public static class Pixels
{
    /// <summary>Half as wide and high. Clear points don't count for the colour: under them our cut-outs still have their old ground.</summary>
    public static byte[] Halve(ReadOnlySpan<byte> from, int width, int height)
    {
        var (halfWidth, halfHeight) = ((width + 1) / 2, (height + 1) / 2);
        var to = new byte[halfWidth * halfHeight * 4];
        for (var y = 0; y < halfHeight; y++)
        {
            var upper = from.Slice(y * 2 * width * 4, width * 4);
            var lower = y * 2 + 1 < height ? from.Slice((y * 2 + 1) * width * 4, width * 4) : upper;
            var row = to.AsSpan(y * halfWidth * 4, halfWidth * 4);
            for (var x = 0; x < halfWidth; x++)
            {
                var left = x * 8;
                var right = x * 2 + 1 < width ? left + 4 : left;
                Mix(upper.Slice(left, 4), upper.Slice(right, 4), lower.Slice(left, 4), lower.Slice(right, 4), row.Slice(x * 4, 4));
            }
        }
        return to;
    }

    private static void Mix(ReadOnlySpan<byte> a, ReadOnlySpan<byte> b, ReadOnlySpan<byte> c, ReadOnlySpan<byte> d, Span<byte> to)
    {
        int solidA = a[3], solidB = b[3], solidC = c[3], solidD = d[3];
        var solid = solidA + solidB + solidC + solidD;
        if (solid == 0)
            return;
        for (var colour = 0; colour < 3; colour++)
            to[colour] = (byte)((a[colour] * solidA + b[colour] * solidB + c[colour] * solidC + d[colour] * solidD + solid / 2) / solid);
        to[3] = (byte)((solid + 2) / 4);
    }

    /// <summary>
    /// Gives each clear point beside a solid one its neighbours' colour. The card mixes neighbouring points at every edge,
    /// and would else draw a thin line of the old ground round each cut-out.
    /// </summary>
    public static void MendEdges(Span<byte> picture, int width, int height)
    {
        var points = MemoryMarshal.Cast<byte, uint>(picture);
        for (var y = 0; y < height; y++)
            for (var x = 0; x < width; x++)
                if (IsClear(points[y * width + x]))
                    points[y * width + x] = Around(points, width, height, x, y);
    }

    private static bool IsClear(uint point) => point >> 24 == 0;

    private static uint Around(ReadOnlySpan<uint> points, int width, int height, int x, int y)
    {
        uint red = 0, green = 0, blue = 0, count = 0;
        for (var v = Math.Max(0, y - 1); v <= Math.Min(height - 1, y + 1); v++)
            for (var h = Math.Max(0, x - 1); h <= Math.Min(width - 1, x + 1); h++)
            {
                var point = points[v * width + h];
                if (IsClear(point))
                    continue;
                red += point & 0xFF;
                green += point >> 8 & 0xFF;
                blue += point >> 16 & 0xFF;
                count++;
            }
        return count == 0 ? 0 : red / count | green / count << 8 | blue / count << 16;
    }
}
