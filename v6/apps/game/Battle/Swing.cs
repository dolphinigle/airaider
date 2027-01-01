using Godot;

namespace Misfits.Game.Battle;

/// <summary>A weapon in one picture: where the hand holds it, and the end that strikes.</summary>
internal readonly record struct Held(Vector2 Grip, Vector2 Tip)
{
    public float Long => Grip.DistanceTo(Tip);
    public float Angle => (Tip - Grip).Angle();
    /// <param name="share">0: in the hand, 1: its end.</param>
    public Vector2 At(float share) => Grip.Lerp(Tip, share);
}

/// <summary>How a weapon sweeps from the wind-up to the blow: hand, length and angle go evenly from one to the other.</summary>
/// <param name="Turn">How far round, in radians: plus is clockwise on the screen.</param>
internal sealed record Swing(Held From, Held To, float Turn)
{
    // The mark says where the tip is halfway; it is looked for in the middle part. Nearer by less than this share of the weapon is as near.
    private const float First = .2f, Last = .8f, AsNear = .1f;
    private const int Steps = 24;

    /// <summary>
    /// There are always two ways round: over the head, or past the feet. The mark decides: the way on which the tip passes nearer to it (D-1103 point 3954).
    /// Without one the short way; but a blade that starts behind the back and turns far goes over the top.
    /// </summary>
    /// <param name="to">In the same frame as the wind-up: with the shift of the pair added.</param>
    public static Swing Of(Held from, Held to, Vector2? mark)
    {
        float near = Mathf.Wrap(to.Angle - from.Angle, -MathF.PI, MathF.PI), round = near > 0 ? near - MathF.Tau : near + MathF.Tau;
        Swing small = new(from, to, near), large = new(from, to, round);
        if (mark is { } at)
        {
            float lead = small.Misses(at) - large.Misses(at);
            if (Math.Abs(lead) > AsNear * to.Long) return lead > 0 ? large : small;
        }
        bool isBehind = Math.Abs(near) > MathF.PI / 2 && MathF.Cos(from.Angle) < 0;
        return isBehind && large.At(.5f).Tip.Y - large.At(.5f).Grip.Y < small.At(.5f).Tip.Y - small.At(.5f).Grip.Y ? large : small;
    }

    /// <param name="share">0: in the wind-up, 1: where it strikes.</param>
    public Held At(float share)
    {
        Vector2 grip = From.Grip.Lerp(To.Grip, share);
        return new(grip, grip + Vector2.FromAngle(From.Angle + Turn * share) * Mathf.Lerp(From.Long, To.Long, share));
    }

    private float Misses(Vector2 mark) => Enumerable.Range(0, Steps + 1).Min(step => At(Mathf.Lerp(First, Last, (float)step / Steps)).Tip.DistanceTo(mark));
}
