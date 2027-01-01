using Godot;

namespace Misfits.Game.Effects;

/// <summary>What a bit looks like. In the order in which they lie on their picture.</summary>
public enum Shape { Dot, Puff, Puff2, Puff3, Tongue, Leaf, Chip, Shard, Drop, Star, Bubble, Flake, Feather, Curl, Rune, Petal, Zed, Note, Heart, Coin }

/// <summary>
/// The bits' shapes and the noise, made by the game itself while it starts: small, soft and always the same. Each shape fills half of its cell, so that there is
/// room for the light round it.
/// </summary>
internal static class Shapes
{
    public const int Across = 8, Down = 3;
    private const int Cell = 128, NoiseWide = 256;

    /// <summary>Red: the body; green: how hot; blue: what is eaten first; alpha: the light round it.</summary>
    public static Texture2D Picture => _picture ?? throw new InvalidOperationException("Make() comes first.");
    public static Texture2D Noise => _noise ?? throw new InvalidOperationException("Make() comes first.");
    private static Texture2D? _picture, _noise;

    /// <summary>Once, while the game starts.</summary>
    public static async Task Make()
    {
        if (_picture is not null) return;
        (Image shapes, Image noise) = await Beside.Make(() => (Painted(), Clouds()));
        (_picture, _noise) = (ImageTexture.CreateFromImage(shapes), ImageTexture.CreateFromImage(noise));
    }

    private static Image Painted()
    {
        byte[] points = new byte[Across * Cell * Down * Cell * 4];
        Parallel.For(0, Across * Down, cell =>
        {
            for (int y = 0; y < Cell; y++)
                for (int x = 0; x < Cell; x++)
                {
                    // 1 is where the body ends, 2 the edge of the cell.
                    float px = (x + .5f) / Cell * 4 - 2, py = (y + .5f) / Cell * 4 - 2;
                    (float body, float hot) = Of((Shape)cell, px, py);
                    float near = Math.Max(0, 1 - MathF.Sqrt(px * px + py * py) / 1.95f);
                    int at = ((cell / Across * Cell + y) * Across * Cell + cell % Across * Cell + x) * 4;
                    (points[at], points[at + 1], points[at + 2], points[at + 3]) = (Byte(body), Byte(hot), Byte(Cloud(px * 1.7f + cell * 9, py * 1.7f, 0)), Byte(near * near * near));
                }
        });
        Image made = Image.CreateFromData(Across * Cell, Down * Cell, false, Image.Format.Rgba8, points);
        made.GenerateMipmaps();
        return made;
    }

    private static (float Body, float Hot) Of(Shape shape, float x, float y)
    {
        float r = MathF.Sqrt(x * x + y * y), a = MathF.Atan2(y, x);
        switch (shape)
        {
            case Shape.Puff or Shape.Puff2 or Shape.Puff3:
                float cloud = Cloud(x * 1.15f + (int)shape * 7.3f, y * 1.15f, 0);
                return (Soft(1.05f - r * .95f + (cloud - .5f) * .9f, .75f), 0);
            case Shape.Tongue:
                // Round below, drawn out to a point above, and a little bent.
                float up = (1 - y) / 2, half = .62f * MathF.Pow(Math.Clamp(up, 0, 1), .1f) * MathF.Sqrt(Math.Max(0, 1 - up * up)) * (up < 0 ? 0 : 1);
                float side = MathF.Abs(x + .16f * MathF.Sin(up * 4));
                return (Soft(half - side, .3f), Soft(half * .55f - side - up * .12f, .3f));
            case Shape.Leaf: return (Edge(.48f * (1 - x * x) - MathF.Abs(y)), .3f * Edge(.05f - MathF.Abs(y)));
            case Shape.Petal: return (Edge(.55f * MathF.Sqrt(Math.Max(0, 1 - x * x)) * (1 - .35f * x) - MathF.Abs(y)), 0);
            case Shape.Feather: return (Edge(.3f * MathF.Sqrt(Math.Max(0, 1 - x * x)) - MathF.Abs(y)), Edge(.04f - MathF.Abs(y)));
            case Shape.Chip: return (Edge(Corners(a, 5, .62f, .3f, 3) - r), 0);
            case Shape.Shard: return (Edge((1 - MathF.Abs(x)) * (y > 0 ? .34f : .2f) - MathF.Abs(y)), Edge((1 - MathF.Abs(x)) * .1f - MathF.Abs(y)));
            case Shape.Drop:
                float thin = y < .25f ? .5f * MathF.Pow(Math.Clamp((y + 1) / 1.25f, 0, 1), 1.4f) : MathF.Sqrt(Math.Max(0, .5f * .5f - (y - .25f) * (y - .25f)));
                return (Edge(thin - MathF.Abs(x)), Edge(.12f - MathF.Sqrt((x + .16f) * (x + .16f) + (y - .2f) * (y - .2f))));
            case Shape.Star: return (Soft(.07f / (MathF.Abs(x) + .06f) * (1 - MathF.Abs(y)) * .3f + .07f / (MathF.Abs(y) + .06f) * (1 - MathF.Abs(x)) * .3f - .16f, .3f), Soft(.3f - r, .3f));
            case Shape.Bubble: return (Math.Max(Edge(.09f - MathF.Abs(r - .88f)), Math.Max(.12f * Edge(.9f - r), Edge(.14f - MathF.Sqrt((x + .36f) * (x + .36f) + (y + .36f) * (y + .36f))))), 0);
            case Shape.Flake:
                float arm = MathF.Abs(Mathf.PosMod(a + MathF.PI / 6, MathF.PI / 3) - MathF.PI / 6) * r, twig = MathF.Abs(MathF.Abs(arm) - .5f * MathF.Abs(r - .55f));
                return (Math.Max(Edge(.07f - arm) * Edge(1 - r), Edge(.05f - twig) * Edge(r - .5f) * Edge(.85f - r)), 0);
            case Shape.Curl: return (Edge(.14f - MathF.Abs(r - .7f)) * (a is > -2.2f and < 2.4f ? 1 : 0), 0);
            case Shape.Rune: return (Math.Max(Edge(.09f - MathF.Abs(x)) * Edge(1 - MathF.Abs(y)), Edge(.09f - MathF.Abs(x + MathF.Abs(y + .1f) - .55f)) * Edge(.55f - MathF.Abs(y + .1f))), 0);
            case Shape.Zed: return (MathF.Abs(x) < .6f && MathF.Abs(y) < .75f ? Edge(MathF.Max(MathF.Max(.13f - MathF.Abs(y + .6f), .13f - MathF.Abs(y - .6f)), .13f - MathF.Abs(x * .78f + y * .62f))) : 0, 0);
            case Shape.Note: return (Math.Max(Edge(1 - MathF.Sqrt((x + .22f) * (x + .22f) / .1f + (y - .6f) * (y - .6f) / .055f)), Math.Max(Edge(.06f - MathF.Abs(x - .06f)) * Edge(.62f - y) * Edge(y + .85f), Edge(.1f - MathF.Abs(y + .68f - (x - .06f) * .6f)) * Edge(x - .04f) * Edge(.55f - x))), 0);
            case Shape.Heart:
                float across = x * 1.25f, high = -y * 1.2f + .1f, round = across * across + high * high - .6f;
                return (Edge(-(round * round * round - across * across * high * high * high)), Edge(.14f - MathF.Sqrt((x + .3f) * (x + .3f) + (y + .3f) * (y + .3f))));
            case Shape.Coin: return (Edge(.72f - r), Edge(.09f - MathF.Abs(r - .5f)));
            default: return (Soft(1 - r, .5f), Soft(.55f - r, .5f));
        }
    }

    private static float Corners(float angle, int many, float least, float more, int seed)
    {
        float at = (angle / MathF.Tau + .5f) * many;
        int one = (int)at;
        float from = least + more * Thrown(one % many, seed), to = least + more * Thrown((one + 1) % many, seed);
        return Mathf.Lerp(from, to, at - one);
    }

    private static float Edge(float inside) => Soft(inside, .05f);
    private static float Soft(float inside, float soft) => Mathf.SmoothStep(0, 1, Math.Clamp(inside / soft, 0, 1));
    private static byte Byte(float share) => (byte)(Math.Clamp(share, 0, 1) * 255);

    private static Image Clouds()
    {
        byte[] points = new byte[NoiseWide * NoiseWide];
        for (int y = 0; y < NoiseWide; y++)
            for (int x = 0; x < NoiseWide; x++) points[y * NoiseWide + x] = Byte((Cloud(x / 32f, y / 32f, NoiseWide / 32) - .5f) * 1.5f + .5f);
        return Image.CreateFromData(NoiseWide, NoiseWide, false, Image.Format.R8, points);
    }

    /// <param name="repeats">After how many of its largest waves it begins again; 0: never.</param>
    private static float Cloud(float x, float y, int repeats)
    {
        float sum = 0, strong = .5f;
        for (int octave = 0; octave < 4; octave++, x *= 2, y *= 2, repeats *= 2, strong /= 2) sum += strong * Waves(x, y, repeats);
        return sum / .9375f;
    }

    private static float Waves(float x, float y, int repeats)
    {
        int left = (int)MathF.Floor(x), top = (int)MathF.Floor(y);
        float across = x - left, down = y - top;
        (across, down) = (across * across * (3 - 2 * across), down * down * (3 - 2 * down));
        return Mathf.Lerp(Mathf.Lerp(At(left, top), At(left + 1, top), across), Mathf.Lerp(At(left, top + 1), At(left + 1, top + 1), across), down);

        float At(int column, int row) => repeats > 0 ? Thrown(Mathf.PosMod(column, repeats), Mathf.PosMod(row, repeats)) : Thrown(column, row);
    }

    private static float Thrown(int a, int b)
    {
        uint mixed = unchecked((uint)(a * 374761393 + b * 668265263));
        mixed = (mixed ^ (mixed >> 13)) * 1274126177;
        return ((mixed ^ (mixed >> 16)) & 0xffff) / 65535f;
    }
}
