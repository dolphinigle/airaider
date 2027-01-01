using Godot;

namespace Misfits.Game.Battle;

/// <summary>Around the blow that fells a boss: a white heart, a golden ring of light that widens, and golden shards that fly (picture midquest-4).</summary>
internal sealed partial class KillBurst : Node2D
{
    private const int Shards = 26, Beams = 18;
    private static readonly Color Gold = new("#ffb52e"), Pale = new("#fff4c8"), Ember = new("#ff7a14");

    /// <summary>0: it lands, 1: nothing of it is left.</summary>
    public float Goes
    {
        set
        {
            field = value;
            Modulate = new(1, 1, 1, Math.Clamp((1 - value) * 3, 0, 1));
            QueueRedraw();
        }
        get;
    }

    public override void _Draw()
    {
        float wide = 1 - MathF.Pow(1 - Math.Min(1, Goes * 2.6f), 3);
        for (int beam = 0; beam < Beams; beam++)
        {
            float angle = beam * MathF.Tau / Beams + beam % 3 * .11f, far = (190 + beam * 67 % 190) * (.5f + .5f * wide), half = .05f + beam % 4 * .012f;
            DrawPolygon([Vector2.Zero, Vector2.FromAngle(angle - half) * far * .5f, Vector2.FromAngle(angle) * far, Vector2.FromAngle(angle + half) * far * .5f], [Pale, beam % 2 == 0 ? Gold : Ember, Gold with { A = .1f }, beam % 2 == 0 ? Gold : Ember]);
        }
        for (int ring = 5; ring > 0; ring--) DrawCircle(Vector2.Zero, 26 * ring, Pale with { A = .2f }, antialiased: true);
        float round = 120 + 210 * wide;
        DrawArc(Vector2.Zero, round, 0, MathF.Tau, 80, Ember with { A = .4f }, 22, antialiased: true);
        DrawArc(Vector2.Zero, round, 0, MathF.Tau, 80, Gold, 10, antialiased: true);
        DrawArc(Vector2.Zero, round, 0, MathF.Tau, 80, Pale, 4, antialiased: true);
        for (int shard = 0; shard < Shards; shard++)
        {
            float angle = shard * 2.399f, far = (90 + shard * 53 % 260) * (.35f + .9f * wide) + 60 * Goes, size = 9 + shard * 7 % 15, turn = shard + Goes * 5;
            Vector2 at = Vector2.FromAngle(angle) * far + new Vector2(0, 130 * Goes * Goes);
            Vector2[] piece = [at + Vector2.FromAngle(turn) * size, at + Vector2.FromAngle(turn + 1.9f) * size * .6f, at + Vector2.FromAngle(turn + 3.3f) * size * 1.1f, at + Vector2.FromAngle(turn + 4.9f) * size * .5f];
            DrawColoredPolygon(piece, shard % 3 == 0 ? Pale : Gold);
            DrawPolyline([.. piece, piece[0]], new("#5a2a08"), 2, antialiased: true);
        }
    }
}
