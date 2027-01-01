using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;

namespace Misfits.Game.Playback;

/// <summary>The shine of an open treasure chest and the coins that lie about it (picture midquest-11).</summary>
internal sealed partial class Hoard : Node2D
{
    private const int Rays = 14, Coins = 120;
    private const float Far = 620, Broad = 350, Heap = 70;
    private static readonly Color Gold = new("#f2b02e"), Pale = new("#ffe27a"), Deep = new("#b06a12"), Light = new("#ffd86a");
    private float _age;

    /// <summary>It lies before the chest. Otherwise it is the light behind it.</summary>
    public bool IsCoins { get; init; }

    /// <summary>0: it is shut, 1: all of it is there.</summary>
    public float Open { set { field = value; QueueRedraw(); } get; }

    public override void _Process(double delta)
    {
        if (IsCoins || Open <= 0) return;
        _age += (float)delta;
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (Open <= 0) return;
        if (IsCoins) Lie();
        else Shine();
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

    /// <summary>A heap, highest in the middle, the farthest drawn first.</summary>
    private void Lie()
    {
        for (int coin = 0; coin < Coins * Open; coin++)
        {
            float row = (float)coin / Coins, across = Thrown(coin) * 2 - 1, high = Heap * (1 - across * across) * (1 - row);
            Vector2 at = new(across * Broad * (.72f + .28f * row), -high + 14 * row);
            float wide = 15 + Thrown(coin + 40) * 6;
            DrawSetTransform(at, (Thrown(coin + 90) - .5f) * .7f, new(1, .46f));
            DrawCircle(new(0, 9), wide + 3, Colours.Ink, antialiased: true);
            DrawCircle(new(0, 7), wide, Deep, antialiased: true);
            DrawCircle(Vector2.Zero, wide + 3, Colours.Ink, antialiased: true);
            DrawCircle(Vector2.Zero, wide, Gold, antialiased: true);
            DrawCircle(Vector2.Zero, wide * .62f, Pale, antialiased: true);
        }
        DrawSetTransform(Vector2.Zero);
    }

    private static float Thrown(int number)
    {
        float wave = MathF.Sin(number * 91.7f + 13.1f) * 43758.5453f;
        return wave - MathF.Floor(wave);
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
