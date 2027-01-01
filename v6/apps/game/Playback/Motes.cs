using Godot;

namespace Misfits.Game.Playback;

/// <summary>After a won fight golden sparks go from the fallen to those who still stand (picture midquest-7).</summary>
internal sealed partial class Motes(IReadOnlyList<Vector2> from, IReadOnlyList<Vector2> to) : Node2D
{
    private const int Each = 13;
    private const float Lags = .45f, Bows = 170;
    private static readonly Color Gold = new("#ffd45c"), Pale = new("#fff6cf");

    /// <summary>0: they lie with the fallen, 1: all have come.</summary>
    public float Goes { set { field = value; QueueRedraw(); } get; }

    public override void _Draw()
    {
        foreach ((int fallen, Vector2 begins) in from.Index())
            for (int mote = 0; mote < Each; mote++)
            {
                float late = Lags * mote / Each, share = Math.Clamp((Goes - late) / (1 - Lags), 0, 1);
                if (share is <= 0 or >= 1) continue;
                Vector2 ends = to[(fallen + mote) % to.Count], start = begins + new Vector2(mote * 37 % 90 - 45, -(mote * 23 % 50));
                float eased = share * share * (3 - 2 * share), clear = Math.Min(1, 4 * Math.Min(share, 1 - share));
                Vector2 at = start.Lerp(ends, eased) - new Vector2(0, MathF.Sin(share * MathF.PI) * (Bows + mote * 19 % 80));
                float round = 4 + mote % 4 * 1.6f;
                DrawCircle(at, round * 2.4f, Gold with { A = .22f * clear }, antialiased: true);
                DrawCircle(at, round, Pale with { A = clear }, antialiased: true);
            }
    }
}
