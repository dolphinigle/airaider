using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Playback.Checks;

internal enum BitLook { Spark, Flame, Chip, Debris, Dust, Smoke }

/// <summary>Something small that flies: where it is follows from the moment alone, so it can stand still, run faster or jump like everything on the clock.</summary>
/// <param name="At">When it comes off.</param>
/// <param name="Speed">In points of the stage a second.</param>
internal readonly record struct Bit(double At, Vector2 From, Vector2 Speed, BitLook Look = BitLook.Spark)
{
    public float Weight { get; init; }
    public float Life { get; init; } = .6f;
    public float Size { get; init; } = 3;
    /// <summary>How fast the air stops it.</summary>
    public float Drag { get; init; } = 1.5f;
    public float Turns { get; init; }
    public float Sways { get; init; }

    public Vector2 After(float age)
    {
        float gone = Drag > 0 ? (1 - MathF.Exp(-Drag * age)) / Drag : age;
        return From + Speed * gone + new Vector2(Sways == 0 ? 0 : MathF.Sin(age * 5 + (float)At * 40) * Sways, Weight * age * age / 2);
    }

    public Vector2 SpeedAfter(float age) => Speed * MathF.Exp(-Drag * age) + new Vector2(0, Weight * age);
}

/// <summary>Everything that flies off a check, in one place of its own: what is solid under what shines. About 250 are alive at most.</summary>
internal sealed partial class CheckBits : Node2D
{
    private static readonly Color Young = new("#fff6cf"), Grown = new("#ffc24a"), Old = new("#f2701f");
    private readonly Bit[] _solid, _light;
    private readonly IReadOnlyList<Picture> _chips;
    private double _now = -1;

    /// <param name="chips">Four splinters and four larger pieces.</param>
    public CheckBits(IEnumerable<Bit> all, IReadOnlyList<Picture> chips)
    {
        ILookup<bool, Bit> by = all.ToLookup(bit => bit.Look is BitLook.Spark or BitLook.Flame);
        (_solid, _light, _chips) = ([.. by[false]], [.. by[true]], chips);
        AddChild(new Layer(on => Each(_solid, (bit, age) => Solid(on, bit, age)), isLight: false));
        AddChild(new Layer(on => Each(_light, (bit, age) => Shining(on, bit, age)), isLight: true));
    }

    public double Now
    {
        set
        {
            _now = value;
            foreach (Node layer in GetChildren()) ((CanvasItem)layer).QueueRedraw();
        }
    }

    private void Each(Bit[] bits, Action<Bit, float> draw)
    {
        foreach (Bit bit in bits) if (_now - bit.At is >= 0 and var age && age < bit.Life) draw(bit, (float)age);
    }

    private static void Shining(CanvasItem on, Bit bit, float age)
    {
        float gone = age / bit.Life;
        Vector2 at = bit.After(age);
        if (bit.Look == BitLook.Flame)
        {
            Light.Put(on, gone < .28f ? Light.Warm : Light.Low, at + new Vector2(MathF.Sin(age * 9 + (float)bit.At * 60) * 5 * gone, 0), bit.Size * (1 - gone * .75f), (1 - gone) * .3f);
            return;
        }
        // It is so fast that it draws a tail.
        on.DrawLine(at - bit.SpeedAfter(age) * .022f, at, (gone < .35f ? Young : gone < .7f ? Grown : Old) with { A = Math.Min(1, (1 - gone) * 2.2f) }, bit.Size * (1 - .5f * gone));
        Light.Put(on, Light.Warm, at, bit.Size * 3.4f, (1 - gone) * .45f);
    }

    private void Solid(CanvasItem on, Bit bit, float age)
    {
        float gone = age / bit.Life;
        Vector2 at = bit.After(age);
        if (bit.Look is BitLook.Dust or BitLook.Smoke)
        {
            Light.Put(on, bit.Look == BitLook.Dust ? Light.Dust : Light.Smoke, at, bit.Size * (.6f + gone), (1 - gone) * .8f);
            return;
        }
        int number = (int)(MathF.Abs(bit.Turns) * 7) % 4 + (bit.Look == BitLook.Debris ? 4 : 0);
        if (_chips[number] is not { Texture: { } open } picture) return;
        Vector2 size = (Vector2)picture.Size * (bit.Size / Math.Max(picture.Size.X, picture.Size.Y));
        on.DrawSetTransform(at, bit.Turns * age);
        on.DrawTextureRect(open, new(-size / 2, size), false, new(1, 1, 1, Math.Min(1, (1 - gone) * 4)));
        on.DrawSetTransform(Vector2.Zero);
    }
}
