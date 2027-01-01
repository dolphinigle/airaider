using Godot;

namespace Misfits.Game.Playback;

/// <summary>A thin thread of fire from the spark on the bar down to where the work is done: what is rolled there happens here (picture midquest-2).</summary>
internal sealed partial class EmberThread : Node2D
{
    private const int Points = 26, Beads = 7;
    private const float Bends = 190;
    private static readonly Color Gold = new("#ffb648"), Pale = new("#fff2c0");
    private float _age;

    /// <summary>On the stage.</summary>
    public Vector2 From { private get; set; }
    public Vector2 To { private get; set; }

    public override void _Process(double delta)
    {
        _age += (float)delta;
        QueueRedraw();
    }

    public override void _Draw()
    {
        Vector2[] line = [.. Enumerable.Range(0, Points).Select(point => At((float)point / (Points - 1)))];
        DrawPolyline(line, Gold with { A = .16f }, 16, antialiased: true);
        DrawPolyline(line, Gold with { A = .45f }, 7, antialiased: true);
        DrawPolyline(line, Pale, 2.5f, antialiased: true);
        // Beads of fire run down it.
        for (int bead = 0; bead < Beads; bead++)
        {
            Vector2 at = At((_age * .9f + (float)bead / Beads) % 1);
            DrawCircle(at, 9, Gold with { A = .35f }, antialiased: true);
            DrawCircle(at, 3.5f, Pale, antialiased: true);
        }
    }

    /// <summary>It leaves the bar sideways and comes down steeply.</summary>
    private Vector2 At(float along)
    {
        Vector2 bend = new(Mathf.Lerp(From.X, To.X, .82f) + Bends * Math.Sign(To.X - From.X) * .3f, From.Y + (To.Y - From.Y) * .12f);
        return From.Lerp(bend, along).Lerp(bend.Lerp(To, along), along) + new Vector2(MathF.Sin(along * 9 + _age * 5) * 3 * MathF.Sin(along * MathF.PI), 0);
    }
}
