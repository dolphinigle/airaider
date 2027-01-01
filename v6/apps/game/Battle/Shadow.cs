using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Battle;

/// <summary>
/// The shadow under somebody. It follows the lower edge of their body, so that a dragon doesn't float over the round spot that does for a man (D-1103 point 4356).
/// It is reckoned once, as they come on the stage.
/// </summary>
internal sealed partial class Shadow : Node2D
{
    /// <summary>One point of it is so many of the stage: it is soft, nobody sees more.</summary>
    public const int Coarse = 4;
    // Of the stage: how far it reaches around each place where the body touches the ground, how much lower it lies, and how close together those places are.
    private const float Beside = 62, Over = 23, Lower = 4, Apart = 14, Dark = .62f;
    // What hangs over the ground darkens it less and less, up to this height; a line steeper than this leads to something held up, not to another foot.
    private const float Hangs = 70, Steepest = .35f;
    private static readonly Color Ink = new(.06f, .03f, .08f);
    private static readonly GradientTexture2D Round = new() { Width = 64, Height = 64, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [Ink with { A = Dark }, Ink with { A = 0 }], Offsets = [.2f, 1] } };
    /// <param name="Strong">1: it stands there. Less: it hangs over it.</param>
    public readonly record struct Touch(Vector2 At, float Strong);

    private readonly Texture2D _drawn;
    private readonly Rect2 _lies;

    private Shadow(Texture2D drawn, Rect2 lies) => (_drawn, _lies) = (drawn, lies);

    /// <summary>Where each sheet touches the ground at rest, in thousandths of its picture (tools/media/enemy_edges.py). People have none: the round spot is theirs.</summary>
    public static IReadOnlyDictionary<string, float[]> Edges(Tables tables) => tables.Find<Dictionary<string, float[]>>("marks/edges") ?? [];

    /// <param name="onStage">From a share of the picture to the stage, seen from where they stand.</param>
    public static Shadow Of(Tables tables, string sheet, float centimetre, Func<Vector2, Vector2> onStage)
    {
        if (Edges(tables).GetValueOrDefault(sheet) is not { Length: > 1 } edge)
        {
            float wide = 46 * centimetre;
            return new(Round, new(-wide, -wide * .17f, wide * 2, wide * .34f));
        }
        return Under([.. OnGround([.. edge.Chunk(2).Select(at => onStage(new Vector2(at[0], at[1]) / 1000)).OrderBy(at => at.X)])]);
    }

    /// <summary>Of a thing that lies across the floor from one place to another.</summary>
    public static Shadow Between(Vector2 from, Vector2 to)
    {
        int steps = Math.Max(1, (int)(from.DistanceTo(to) / Apart));
        return Under([.. Enumerable.Range(0, steps + 1).Select(step => new Touch(from.Lerp(to, (float)step / steps), 1)).OrderBy(touch => touch.At.X)]);
    }

    private static Shadow Under(Touch[] touches)
    {
        Rect2 lies = Around(touches);
        Vector2I size = new((int)MathF.Ceiling(lies.Size.X / Coarse), (int)MathF.Ceiling(lies.Size.Y / Coarse));
        byte[] points = new byte[size.X * size.Y * 4];
        float[] dark = Darkness(touches, lies.Position, size);
        for (int at = 0; at < dark.Length; at++) (points[at * 4], points[at * 4 + 1], points[at * 4 + 2], points[at * 4 + 3]) = ((byte)Ink.R8, (byte)Ink.G8, (byte)Ink.B8, (byte)(dark[at] * 255));
        return new(ImageTexture.CreateFromImage(Image.CreateFromData(size.X, size.Y, false, Image.Format.Rgba8, points)), new(lies.Position, size * Coarse));
    }

    /// <summary>
    /// The ground is the line that carries the feet. Whatever of the body ends above it, a loincloth or a raised claw, has its shadow there too, and a paler one: it
    /// never floats in the air itself.
    /// </summary>
    /// <param name="edge">The lower edge of the body from left to right.</param>
    public static IEnumerable<Touch> OnGround(IReadOnlyList<Vector2> edge)
    {
        List<Vector2> feet = [];
        foreach (Vector2 at in edge)
        {
            while (feet.Count > 1 && (feet[^1] - feet[^2]).Cross(at - feet[^2]) >= 0) feet.RemoveAt(feet.Count - 1);
            feet.Add(at);
        }
        while (feet.Count > 1 && feet[1].Y - feet[0].Y > Steepest * (feet[1].X - feet[0].X)) feet.RemoveAt(0);
        while (feet.Count > 1 && feet[^2].Y - feet[^1].Y > Steepest * (feet[^1].X - feet[^2].X)) feet.RemoveAt(feet.Count - 1);
        foreach (Vector2 at in edge)
        {
            int next = feet.FindIndex(foot => foot.X >= at.X);
            float ground = next < 0 ? feet[^1].Y : next == 0 ? feet[0].Y : Mathf.Remap(at.X, feet[next - 1].X, feet[next].X, feet[next - 1].Y, feet[next].Y);
            yield return new(new(at.X, ground), Math.Clamp(1 - (ground - at.Y) / Hangs, 0, 1));
        }
    }

    /// <summary>All of it: what the places take up, and as far as it reaches around them.</summary>
    public static Rect2 Around(IReadOnlyList<Touch> touches)
    {
        Vector2 least = new(touches.Min(touch => touch.At.X) - Beside, touches.Min(touch => touch.At.Y) - Over + Lower), most = new(touches.Max(touch => touch.At.X) + Beside, touches.Max(touch => touch.At.Y) + Over + Lower);
        return new(least, most - least);
    }

    /// <summary>How dark each point of it is. Where two places lie close together the ground between them is dark too.</summary>
    public static float[] Darkness(IReadOnlyList<Touch> touches, Vector2 from, Vector2I size)
    {
        float[] dark = new float[size.X * size.Y];
        for (int number = 0; number < touches.Count; number++)
        {
            Touch here = touches[number], next = touches[Math.Min(number + 1, touches.Count - 1)];
            float apart = next.At.X - here.At.X;
            int steps = apart < Beside ? Math.Max(1, (int)(apart / Apart)) : 1;
            for (int step = 0; step < steps; step++) Spot(here.At.Lerp(next.At, (float)step / steps), Mathf.Lerp(here.Strong, next.Strong, (float)step / steps));
        }
        return dark;

        void Spot(Vector2 on, float strong)
        {
            Vector2 middle = (on + new Vector2(0, Lower) - from) / Coarse, reach = new(Beside / Coarse, Over / Coarse);
            for (int y = Math.Max(0, (int)(middle.Y - reach.Y)); y < Math.Min(size.Y, middle.Y + reach.Y); y++)
                for (int x = Math.Max(0, (int)(middle.X - reach.X)); x < Math.Min(size.X, middle.X + reach.X); x++)
                {
                    float far = ((new Vector2(x + .5f, y + .5f) - middle) / reach).Length();
                    dark[y * size.X + x] = Math.Max(dark[y * size.X + x], strong * Dark * (1 - Mathf.SmoothStep(.2f, 1, far)));
                }
        }
    }

    public override void _Draw() => DrawTextureRect(_drawn, _lies, false);
}
