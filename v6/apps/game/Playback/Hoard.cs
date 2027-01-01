using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Playback;

/// <summary>The shine of an open treasure chest (picture midquest-11).</summary>
internal sealed partial class Hoard : Node2D
{
    private const int Rays = 14;
    private const float Far = 620;
    private static readonly Color Light = new("#ffd86a");
    private float _age;

    /// <summary>0: it is shut, 1: all of it is there.</summary>
    public float Open { set { field = value; QueueRedraw(); } get; }

    public override void _Process(double delta)
    {
        if (Open <= 0) return;
        _age += (float)delta;
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (Open <= 0) return;
        Shine();
    }

    private void Shine()
    {
        for (int ray = 0; ray < Rays; ray++)
        {
            float angle = -MathF.PI / 2 + ((ray + .5f) / Rays - .5f) * 2.9f + MathF.Sin(_age * .5f + ray) * .03f, half = .035f + ray % 3 * .018f, far = Far * Open * (.75f + ray * 7 % 5 * .08f);
            Color near = Light with { A = .34f * Open }, gone = Light with { A = 0 };
            DrawPolygon([Vector2.Zero, Vector2.FromAngle(angle - half) * far, Vector2.FromAngle(angle + half) * far], [near, gone, gone]);
        }
        for (int ring = 6; ring > 0; ring--) DrawCircle(Vector2.Zero, ring * 62 * Open, Light with { A = .055f * Open }, antialiased: true);
    }

}

/// <summary>Coloured paper that comes down when a quest is won.</summary>
internal sealed partial class Snips : Node2D
{
    private const int Count = 64;
    private static readonly Color[] Papers = [new("#f0b73a"), new("#d23a34"), new("#8a4ec0"), new("#3f8fd2"), new("#6fc22c")];
    private float _age;

    public override void _Process(double delta)
    {
        _age += (float)delta;
        QueueRedraw();
    }

    public override void _Draw()
    {
        for (int snip = 0; snip < Count; snip++)
        {
            float speed = 120 + snip * 37 % 110, down = (snip * 173 % 900 + _age * speed) % 980 - 90, across = snip * 311 % (int)BattleStage.Wide + MathF.Sin(_age * 1.6f + snip) * 34, turn = _age * (1.5f + snip % 4 * .6f) + snip;
            if (down > BattleStage.Floor) continue;
            Vector2 along = Vector2.FromAngle(turn) * (10 + snip % 3 * 3), broad = along.Orthogonal().Normalized() * 5 * MathF.Cos(turn * 1.7f);
            DrawColoredPolygon([new Vector2(across, down) - along - broad, new Vector2(across, down) + along - broad, new Vector2(across, down) + along * .8f + broad + new Vector2(0, .5f), new Vector2(across, down) - along * .8f + broad + new Vector2(0, .5f)], Papers[snip % Papers.Length]);
        }
    }
}
