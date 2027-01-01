using Godot;

namespace Misfits.Game.Battle;

/// <summary>What is seen around somebody's body and under their feet: the flames of one who is strengthened, the wisps of one who is weakened, the gold ring of one who is struck (picture midquest-1).</summary>
internal sealed partial class Around : Node2D
{
    private const int Flames = 9, Points = 9;
    private const float RingFlat = .15f;
    private static readonly Color Gold = new("#ffb23a");
    private static readonly GradientTexture2D Soft = new() { Width = 96, Height = 96, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [Colors.White, new(1, 1, 1, .45f), new(1, 1, 1, 0)], Offsets = [0, .5f, 1] } };
    private float _age, _in;
    private Color _colour;

    /// <summary>As large as they are at rest.</summary>
    public Vector2 Body { get; init; }

    /// <summary>None: nothing lasts on them that is seen around them.</summary>
    public Color? Colour { private get; set; }

    /// <summary>1: they have just been struck, 0: nothing is seen of it any more.</summary>
    public float Ring { private get; set { field = value; QueueRedraw(); } }

    public override void _Process(double delta)
    {
        if (Colour is { } colour) _colour = colour;
        float to = Colour is null ? 0 : 1;
        if (to == 0 && _in == 0) return;
        (_in, _age) = (Mathf.MoveToward(_in, to, (float)delta * 3), _age + (float)delta);
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_in > 0)
        {
            Vector2 size = Body * new Vector2(1.9f, 1.35f);
            DrawTextureRect(Soft, new(-size.X / 2, -Body.Y / 2 - size.Y / 2, size.X, size.Y), false, _colour with { A = .5f * _in });
            for (int flame = 0; flame < Flames; flame++) Flame(flame);
        }
        if (Ring <= 0) return;
        DrawSetTransform(Vector2.Zero, 0, new(1, RingFlat));
        float round = Math.Clamp(Body.X * .5f, 140, 190) * (1.15f - .15f * Ring);
        DrawArc(Vector2.Zero, round, 0, MathF.Tau, 56, Gold with { A = .35f * Ring }, 20, antialiased: true);
        DrawArc(Vector2.Zero, round, 0, MathF.Tau, 56, new Color("#fff0b8") with { A = Ring }, 8, antialiased: true);
        DrawSetTransform(Vector2.Zero);
    }

    /// <summary>A tongue that licks up along their side and dies out.</summary>
    private void Flame(int number)
    {
        float life = (_age * (.55f + number % 3 * .13f) + number * .37f) % 1, side = ((number + .5f) / Flames - .5f) * Body.X * 1.25f, from = -life * Body.Y * .55f, high = Body.Y * (.34f + number % 4 * .09f);
        Vector2[] tongue = new Vector2[Points];
        Color[] colours = new Color[Points];
        for (int point = 0; point < Points; point++)
        {
            float along = (float)point / (Points - 1);
            tongue[point] = new(side + MathF.Sin(along * 5 + _age * 4 + number * 1.9f) * 15 * along, from - along * high);
            colours[point] = _colour.Lightened(.2f) with { A = _in * MathF.Sin(life * MathF.PI) * (1 - along) * .8f };
        }
        DrawPolylineColors(tongue, colours, 11 - number % 3 * 3, antialiased: true);
    }
}
