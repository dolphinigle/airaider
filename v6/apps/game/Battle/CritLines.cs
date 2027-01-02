using Godot;

namespace Misfits.Game.Battle;

/// <summary>
/// A critical hit: thick comic lines shoot in from all around, over everybody but the two it is about (accepted: D-1103 point 3352, from experiments/E-0716).
/// The same spikes for every damage: black, white, and some in its colour.
/// </summary>
internal sealed partial class CritLines : Node2D
{
    private const int Spikes = 42, EachOfFew = 3;
    private const float Far = 2040, Flat = .86f;
    private static readonly Color Ink = new("#120c0e"), Paper = new("#fffaf2");
    private float _in;

    public Color Colour { get; set; }
    /// <summary>Everything else loses a little of its colour. Not where it has other colours already: in a killing blow.</summary>
    public bool Dims { private get; set; } = true;

    /// <summary>Only some, thinner and farther out: for a blow that is great without being critical.</summary>
    public bool IsFew { private get; set; }

    /// <summary>0: outside the screen, 1: close round the blow.</summary>
    public float In
    {
        set
        {
            _in = value;
            Visible = value > 0;
            QueueRedraw();
        }
    }

    public override void _Draw()
    {
        if (Dims && !IsFew) DrawCircle(Vector2.Zero, Far, new Color(.28f, .26f, .32f, .3f * _in));
        for (int spike = 0; spike < Spikes; spike++)
        {
            if (IsFew && spike % EachOfFew != 0) continue;
            float angle = (spike + .75f * Thrown(spike + 61)) / Spikes * MathF.Tau;
            float near = (324 + Thrown(spike + 71) * 228) * (1 + .25f * MathF.Abs(MathF.Cos(angle))), at = Mathf.Lerp(1800, near, _in), half = (.055f + Thrown(spike + 81) * .065f) / 2 * (IsFew ? .6f : 1);
            Spike(angle + half * 1.5f, at + 108, half * .84f, Paper);
            Spike(angle, at, half, spike % 5 is 1 or 4 ? Colour : Ink);
        }
    }

    private void Spike(float angle, float from, float half, Color colour) => DrawPrimitive(
        [To(angle, from, Flat), To(angle - half, Far, 1), To(angle + half, Far, 1)], [colour, colour, colour], [Vector2.Zero, Vector2.Zero, Vector2.Zero]);

    private static Vector2 To(float angle, float far, float flat) => new(MathF.Cos(angle) * far, MathF.Sin(angle) * far * flat);

    private static float Thrown(int number)
    {
        float wave = MathF.Sin(number * 127.1f + 31.7f) * 43758.5453f;
        return wave - MathF.Floor(wave);
    }
}
