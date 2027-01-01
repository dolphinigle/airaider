using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Playback;

/// <summary>
/// After a won fight golden sparks go from the fallen to those who still stand (picture midquest-7). Each pops out, hangs for a blink, is pulled in faster and
/// faster, and lands with a small knock (D-1103 point 4350).
/// </summary>
internal sealed partial class Motes(IReadOnlyList<Vector2> from, IReadOnlyList<Vector2> to) : Node2D
{
    private const int Each = 11;
    private const double Flies = .55, NextAfter = .03, Knocks = .16;
    /// <summary>So much of its time it pops out, and until then it hangs.</summary>
    private const float Pops = .26f, Hangs = .4f;
    private static readonly Color Gold = new("#ffd45c"), Pale = new("#fff6cf");

    /// <summary>When the first has landed, and when all have.</summary>
    public const double First = Flies, All = Flies + NextAfter * (Each - 1) + Knocks;

    /// <summary>Seconds since the first came out.</summary>
    public double Now { set { field = value; QueueRedraw(); } get; }

    public override void _Draw()
    {
        foreach ((int fallen, Vector2 begins) in from.Index())
            for (int mote = 0; mote < Each; mote++)
            {
                double age = Now - mote * NextAfter;
                if (age <= 0 || age >= Flies + Knocks) continue;
                Vector2 ends = to[(fallen + mote) % to.Count];
                if (age > Flies) Knock(ends, (float)((age - Flies) / Knocks));
                else Fly(begins, ends, mote, (float)(age / Flies));
            }
    }

    private void Fly(Vector2 begins, Vector2 ends, int mote, float share)
    {
        float angle = -MathF.PI / 2 + ((mote * 37 % Each + .5f) / Each - .5f) * 2.6f, out_ = Curves.Lands(Math.Min(1, share / Pops)), pulled = Curves.Leaves(Math.Clamp((share - Hangs) / (1 - Hangs), 0, 1));
        Vector2 hangs = begins + Vector2.FromAngle(angle) * (90 + mote * 29 % 70), at = begins.Lerp(hangs, out_).Lerp(ends, pulled), before = hangs.Lerp(ends, Math.Max(0, pulled - .12f));
        float round = 4 + mote % 4 * 1.6f;
        // So fast that it draws a tail.
        if (pulled > .03f) DrawLine(before, at, Gold with { A = .45f }, round * 1.5f, antialiased: true);
        DrawCircle(at, round * 2.4f, Gold with { A = .22f }, antialiased: true);
        DrawCircle(at, round, Pale, antialiased: true);
    }

    private void Knock(Vector2 at, float share)
    {
        float wide = 34 * Curves.Lands(share);
        DrawCircle(at, wide, Pale with { A = .4f * (1 - share) }, antialiased: true);
    }
}
