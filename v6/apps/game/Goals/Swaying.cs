using Godot;
using Misfits.Game.Kit;

namespace Misfits.Game.Goals;

/// <summary>What moves behind "Goal complete": a wave goes through the garland, the sun swings before it and its glow breathes, the company hops, and paper bursts up and then falls.</summary>
internal sealed partial class Swaying : Control
{
    private const float GarlandWide = 1536, Strip = 4, People = 300;
    private readonly Piece _glow = new(null), _garland = new(Ink()), _sun = new(null), _left = new(Ink()), _right = new(Ink());
    private readonly BurstOfPaper _paper = new();
    private readonly float _peopleHigh;

    public Swaying(float peopleHigh)
    {
        (MouseFilter, _peopleHigh) = (MouseFilterEnum.Ignore, peopleHigh);
        foreach (Node2D part in new Node2D[] { _garland, _glow, _sun, _left, _right, _paper }) AddChild(part);
        _garland.Draws = Garland;
        (_glow.Position, _glow.Draws) = (new(780, 166), _ => Glow());
        (_sun.Position, _sun.Draws) = (new(780, 163), _ => _sun.DrawTextureRect(Printed.Of("goal-sun"), new(-155, -155, 310, 310), false));
        (_left.Draws, _right.Draws) = (_ => Cheering(_left, "cheer-left"), _ => Cheering(_right, "cheer-right"));
    }

    private static CanvasItemMaterial Ink() => new() { BlendMode = CanvasItemMaterial.BlendModeEnum.Mul };

    public void Show(float time)
    {
        _garland.At(time);
        float comes = Battle.Curves.Springs(Share(time, .09f, .48f)), swings = 5 * MathF.Sin(time * 1.5f) + 50 * MathF.Exp(-time * 1.6f) * MathF.Sin(time * 5);
        (_sun.Scale, _sun.Rotation) = (Vector2.One * Math.Max(.001f, comes), Mathf.DegToRad(swings));
        (_glow.Scale, _glow.Modulate) = (Vector2.One * Math.Max(.001f, Battle.Curves.Lands(Share(time, .2f, .7f))), new(1, 1, 1, .65f + .35f * MathF.Sin(time * 2.1f)));
        Hops(_left, new(12 + People / 2, Size.Y - 20), time, 0);
        Hops(_right, new(Size.X - 12 - People / 2, Size.Y - 20), time, 1);
        _paper.Show(time);
    }

    private static float Share(float time, float from, float takes) => Math.Clamp((time - from) / takes, 0, 1);

    /// <summary>High at first, and gently as long as one looks.</summary>
    private static void Hops(Piece who, Vector2 stands, float time, int number)
    {
        float big = time < 3 ? 1 : .45f, hop = MathF.Abs(MathF.Sin(time * (time < 3 ? 5.2f : 2.6f) + number * .9f)) * big;
        (who.Position, who.Scale, who.Rotation) = (stands - new Vector2(0, 13 * hop), new(1, 1 + .018f * hop), Mathf.DegToRad(.9f * MathF.Sin(time * 2.6f + number * 2)));
    }

    private void Garland(float time)
    {
        Texture2D print = Printed.Of("garland");
        float swing = 5 * (1 + 2.2f * MathF.Exp(-time * 1.3f)), high = print.GetHeight();
        for (float x = 0; x < GarlandWide; x += Strip)
            _garland.DrawTextureRectRegion(print, new(12 + x, 4 + swing * MathF.Sin(time * 1.9f - x * .006f) * MathF.Sin(MathF.PI * x / GarlandWide), Strip, high), new(x, 0, Strip, high));
    }

    private void Glow()
    {
        for (int ring = 24; ring > 0; ring--) _glow.DrawCircle(Vector2.Zero, 250f * ring / 24, new(Colours.Gilt.Lightened(.35f), .035f));
    }

    private void Cheering(Piece who, string name)
    {
        Texture2D print = Printed.Of(name);
        float scale = Math.Min(People / print.GetWidth(), _peopleHigh / print.GetHeight());
        Vector2 size = print.GetSize() * scale;
        who.DrawTextureRect(print, new(-size.X / 2, -size.Y, size.X, size.Y), false);
    }

    /// <summary>It is drawn about its own place, so that it turns and grows there.</summary>
    private sealed partial class Piece : Node2D
    {
        private float _time;

        public Piece(Material? ink) => (Material, TextureFilter) = (ink, TextureFilterEnum.LinearWithMipmaps);

        public Action<float> Draws { private get; set; } = _ => { };

        /// <summary>Only for what has another shape each time.</summary>
        public void At(float time)
        {
            _time = time;
            QueueRedraw();
        }

        public override void _Draw() => Draws(_time);
    }
}
