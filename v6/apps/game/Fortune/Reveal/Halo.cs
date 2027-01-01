using Godot;
using Misfits.Game.Battle;

namespace Misfits.Game.Fortune.Reveal;

/// <summary>The light of a rarity behind what stands there and on the floor under it, and the rays that break out as it is uncovered.</summary>
internal sealed partial class Halo : Node2D
{
    private const int Rays = 18;
    private const float Waits = .62f, Turns = .06f, FloorFlat = .2f;
    private static readonly GradientTexture2D Soft = new() { Width = 128, Height = 128, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [Colors.White, new(1, 1, 1, .4f), new(1, 1, 1, 0)], Offsets = [0, .45f, 1] } };
    private readonly Color _light;
    private float _age;

    /// <param name="body">How large what it shines behind is.</param>
    public Halo(Color light, Vector2 body)
    {
        (_light, Body) = (light, body);
        Material = new CanvasItemMaterial { BlendMode = CanvasItemMaterial.BlendModeEnum.Add };
    }

    public Vector2 Body { get; set { field = value; QueueRedraw(); } }

    /// <summary>How strong the rays are, 0 to 1.</summary>
    public float Shines { get; set { field = value; QueueRedraw(); } }

    public override void _Process(double delta)
    {
        _age += (float)delta;
        if (IsVisibleInTree()) QueueRedraw();
    }

    public override void _Draw()
    {
        float breath = Waits + .05f * MathF.Sin(_age * 1.7f) + .4f * Shines;
        Vector2 middle = new(0, -Body.Y * .5f), size = new Vector2(Body.X * 1.9f, Body.Y * 1.45f);
        DrawTextureRect(Soft, new(middle - size / 2, size), false, _light with { A = breath * .9f });
        Vector2 pool = new(Body.X * 2, Body.X * 2 * FloorFlat);
        DrawTextureRect(Soft, new(-pool / 2, pool), false, _light with { A = Math.Min(1, breath * 1.8f) });
        if (Shines <= 0) return;
        float far = Body.Y * (.75f + .45f * Shines);
        Color near = _light.Lightened(.25f) with { A = .5f * Shines }, gone = _light with { A = 0 };
        for (int ray = 0; ray < Rays; ray++)
        {
            float angle = (ray + .3f * MathF.Sin(ray * 2.3f)) / Rays * MathF.Tau + _age * Turns, half = .035f + ray % 3 * .025f, reach = far * (.8f + ray * 7 % 5 * .1f);
            DrawPolygon([middle, middle + Vector2.FromAngle(angle - half) * reach, middle + Vector2.FromAngle(angle + half) * reach], [near, gone, gone]);
        }
    }

    /// <summary>They break out, and a little of them stays.</summary>
    public void Bursts(Timeline time, double at)
    {
        const double Long = 1.8;
        const float Left = .28f;
        time.Over(at, Long, share => Shines = Left + (1 - Left) * (1 - Curves.Lands(share)));
    }
}
