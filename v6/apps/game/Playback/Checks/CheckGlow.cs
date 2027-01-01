using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Pictures;

namespace Misfits.Game.Playback.Checks;

/// <summary>The light in the room: it gets dark around the two that matter, a gleam runs along the blade, each blow flashes where it lands, and gold shines out of what has sprung open.</summary>
internal sealed partial class CheckGlow : Node2D
{
    private const float K = CheckShowers.Larger, DarkFrom = 210 * K, DarkAll = 780 * K, DarkWide = 2400;
    private static readonly Color Night = new("#060814");
    private static readonly GradientTexture2D Dark = new() { Width = 256, Height = 256, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [Night with { A = 0 }, Night], Offsets = [DarkFrom / DarkWide, DarkAll / DarkWide] } };
    private static readonly Color Ray = new("#ffd66e");
    private readonly Vector2 _at, _middle, _between;
    private readonly (Vector2 Hilt, Vector2 Tip)? _blade;
    private readonly float _hard;
    private readonly bool _isPassed;
    private readonly IReadOnlyList<Picture> _bursts;
    private double _now = -1;

    /// <param name="at">Where they strike.</param>
    /// <param name="middle">Of the thing.</param>
    /// <param name="between">In the middle of the two.</param>
    /// <param name="ready">What gleams as they get ready: the blade from its hilt to its tip, or a hand.</param>
    public CheckGlow(Vector2 at, Vector2 middle, Vector2 between, (Vector2 Hilt, Vector2 Tip)? ready, float hard, bool isPassed, IReadOnlyList<Picture> bursts)
    {
        (_at, _middle, _between, _blade, _hard, _isPassed, _bursts) = (at, middle, between, ready, hard, isPassed, bursts);
        AddChild(new Layer(Darkens, isLight: false));
        AddChild(new Layer(Shines, isLight: true));
    }

    public double Now
    {
        set
        {
            _now = value;
            foreach (Node layer in GetChildren()) ((CanvasItem)layer).QueueRedraw();
        }
    }

    private void Darkens(CanvasItem on)
    {
        double last = CheckBeats.Last;
        float dark = .8f * Curves.Lands(CheckBeats.Share(_now, .1, .35)) * (1 - Curves.Lands(CheckBeats.Share(_now, last + .05, .15)) * (_isPassed ? .65f : .2f)) * (1 - CheckBeats.Share(_now, CheckBeats.Leaves, CheckBeats.Lifts));
        if (dark > 0) on.DrawTextureRect(Dark, new(_between - new Vector2(DarkWide, DarkWide), 2 * DarkWide, 2 * DarkWide), false, new(1, 1, 1, dark));
    }

    private void Shines(CanvasItem on)
    {
        if (_blade is var (hilt, tip))
            foreach (double begins in CheckBeats.Ready)
                if (CheckBeats.Share(_now, begins, .22) is > 0 and < 1 and var along)
                {
                    float swells = MathF.Sin(along * MathF.PI);
                    Light.Put(on, Light.White, hilt.Lerp(tip, along), (20 + 26 * swells) * K);
                    Light.Put(on, Light.Warm, hilt.Lerp(tip, along), 80 * swells * K, .6f);
                }
        int hit = Array.FindLastIndex(CheckBeats.Hits, one => _now >= one);
        if (hit < 0) return;
        float since = (float)(_now - CheckBeats.Hits[hit]), goes = 1 - CheckBeats.Share(_now, CheckBeats.Last + .5, .8);
        bool isOpen = _isPassed && _now > CheckBeats.Last + .1;
        if (!isOpen)
        {
            // It glows more there with each blow.
            Light.Put(on, Light.Warm, _at, (60 + 60 * hit) * K, (.25f + .2f * hit) * _hard * goes);
            Light.Put(on, Light.Warm, _at, 250 * K * MathF.Exp(-since * 7), .9f * _hard * MathF.Exp(-since * 9));
            Light.Put(on, Light.White, _at, 90 * K * MathF.Exp(-since * 10), _hard * MathF.Exp(-since * 12));
        }
        if (_isPassed) Opens(on, (float)(_now - CheckBeats.Last - .06));
        if (since < .2f) Burst(on, hit, since);
    }

    /// <summary>Rays of gold that slowly turn.</summary>
    private void Opens(CanvasItem on, float age)
    {
        if (age <= 0) return;
        float clear = Math.Min(1, age * 8) * (1 - .55f * Math.Clamp((age - .3f) / 1.2f, 0, 1)) * (1 - CheckBeats.Share(_now, CheckBeats.Leaves - .05, .4));
        if (clear <= 0) return;
        for (int ray = 0; ray < 11; ray++)
        {
            float half = .075f + .03f * MathF.Sin(ray * 2.3f + (float)_now * 2), angle = ray * MathF.Tau / 11 + (float)_now * .22f, far = 620 * K;
            Color gone = Ray with { A = 0 };
            on.DrawPolygon([_middle, _middle + Vector2.FromAngle(angle - half) * far, _middle + Vector2.FromAngle(angle + half) * far], [Ray with { A = .34f * clear }, gone, gone]);
        }
        Light.Put(on, Light.Warm, _middle, 330 * K, .5f * clear);
        Light.Put(on, Light.Hot, _middle, 160 * K, .5f * clear);
    }

    /// <summary>A painted burst, thrown back from the thing.</summary>
    private void Burst(CanvasItem on, int hit, float since)
    {
        if (_bursts[since > .11f ? 3 : hit] is not { Texture: { } open } picture) return;
        float wide = (hit switch { 0 => 250, 1 => 370, _ => _isPassed ? 640 : 420 }) * K * (.75f + since * 3) * (.4f + .6f * _hard), high = wide * picture.Size.Y / picture.Size.X;
        on.DrawSetTransform(_at, hit switch { 0 => 0, 1 => .25f, _ => -.1f });
        on.DrawTextureRect(open, new(-wide * .58f, -high * .55f, wide, high), false, new(1, 1, 1, Math.Clamp(1.3f - since * 6, 0, 1)));
        on.DrawSetTransform(Vector2.Zero);
    }
}
