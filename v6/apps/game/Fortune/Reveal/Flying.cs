using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>
/// How each piece of a cover leaves, and how who was under it comes out (concept-art.md, "To build it in v6 (FT-117)", 5; liked in the demo of ten, D-1103 point 2334). Every one takes how
/// much of its time is gone. Nothing of it is lasting: a piece is gone at the end.
/// </summary>
internal static class Flying
{
    public const double ClothLong = .95, TumbleLong = 1.25, RingLong = 1.2, SeatLong = 1.6, PopLong = .5, HopLong = .8;
    /// <summary>When of a hop, how high as a share of its height, and how broad and tall.</summary>
    private readonly record struct Squash(float When, float Up, float Wide, float High);
    private static readonly Squash[] Hop = [new(0, 0, 1.16f, .62f), new(.12f, 0, 1.2f, .6f), new(.4f, .14f, .9f, 1.14f), new(.65f, 0, 1.1f, .88f), new(.82f, .02f, .98f, 1.03f), new(1, 0, 1, 1)];

    /// <summary>A cloak, or what hung over a cage: up and to the left, turning and growing.</summary>
    public static void Cloth(Cutout piece, Vector2 from, float share)
    {
        float way = Curves.Lands(share);
        piece.Position = from + piece.Size * new Vector2(-.55f, -.85f) * way;
        piece.Rotation = Mathf.DegToRad(-24) * way;
        piece.Scale = Vector2.One * Mathf.Lerp(.9f, 1.25f, way);
        piece.Modulate = new(1, 1, 1, GoneFrom(.7f, share));
    }

    /// <summary>What was carried: it tumbles up and to the right and lands on the floor.</summary>
    public static void Tumbles(Cutout piece, Vector2 from, float share)
    {
        const float Top = .45f, Down = .9f;
        float up = Math.Min(1, share / Top), down = Math.Clamp((share - Top) / (Down - Top), 0, 1);
        Vector2 high = from + piece.Size * new Vector2(1.1f, -1.2f), floor = new(from.X + piece.Size.X * 2.2f, -piece.Size.Y * .3f);
        piece.Position = share < Top ? from.Lerp(high, Curves.Lands(up)) : new(Mathf.Lerp(high.X, floor.X, down), Mathf.Lerp(high.Y, floor.Y, down * down));
        piece.Rotation = Mathf.DegToRad(share < Top ? 200 * Curves.Lands(up) : 200 + 230 * down);
        piece.Modulate = new(1, 1, 1, GoneFrom(Down, share));
    }

    /// <summary>Splinters of a cage, ends of a rope: a ring that grows.</summary>
    public static void Rings(Cutout piece, Vector2 from, float share)
    {
        float way = Curves.Lands(share);
        piece.Position = from + new Vector2(0, piece.Size.Y * .06f * way);
        piece.Scale = Vector2.One * Mathf.Lerp(.75f, 1.8f, way);
        piece.Modulate = new(1, 1, 1, GoneFrom(.65f, share));
    }

    /// <summary>What somebody sat on stays a while.</summary>
    public static void Stays(Cutout piece, float share) => piece.Modulate = new(1, 1, 1, GoneFrom(.65f, share));

    /// <summary>Whoever stood is there with a little spring.</summary>
    public static void Pops(Node2D who, float share) => who.Scale = new Vector2(.86f, .8f).Lerp(Vector2.One, Curves.Springs(share));

    /// <summary>Whoever sat or was bound jumps up.</summary>
    /// <param name="tall">How tall they are.</param>
    public static void Hops(Node2D who, float tall, float share)
    {
        int next = Math.Max(1, Array.FindIndex(Hop, squash => squash.When >= share));
        Squash from = Hop[next - 1], to = Hop[next];
        float way = (share - from.When) / (to.When - from.When), smooth = way * way * (3 - 2 * way);
        who.Position = new(who.Position.X, -tall * Mathf.Lerp(from.Up, to.Up, smooth));
        who.Scale = new(Mathf.Lerp(from.Wide, to.Wide, smooth), Mathf.Lerp(from.High, to.High, smooth));
    }

    private static float GoneFrom(float when, float share) => share <= when ? 1 : (1 - share) / (1 - when);
}
