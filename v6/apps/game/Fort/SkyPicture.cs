using System.Text.Json;
using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Pictures;

namespace Misfits.Game.Fort;

/// <summary>The sky with its sun and clouds, which stands still however the fort is moved (land-and-sky.md, "How the sky works"). A clear day; weather, hours and drifting come with everything that moves.</summary>
internal sealed partial class SkyPicture : Node2D
{
    // The page it was laid out for, and how far down the sky's colours reach there.
    private const float PageWide = 1672, Reach = 640, Clear = .45f;
    private const int Clouds = 26;
    private static readonly Vector2 Sun = new(1330, 130);
    private static readonly Color SunLight = new("ffecaa"), SunItself = new("fff6d8");

    private readonly GradientTexture2D _colours;
    private readonly GradientTexture2D _glow = new() { Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Width = 256, Height = 256 };
    private readonly Pass _clouds;
    private Vector2 _page;

    public SkyPicture(PictureLoader pictures, Tables tables, Key<Season> season)
    {
        string[] colours = season.Name switch
        {
            "spring" => ["4f9fe0", "9ad0f2", "e9f6f4"],
            "summer" => ["2f86dd", "74bdf0", "dff2f6"],
            "autumn" => ["5f93c4", "b3cddc", "f8e3c0"],
            _ => ["7ea9cf", "bdd5e6", "f0f4f8"],
        };
        _colours = new() { Gradient = new() { Colors = [.. colours.Select(colour => new Color(colour))], Offsets = [0, .5f, 1] }, FillFrom = Vector2.Zero, FillTo = Vector2.Down, Width = 4, Height = 512 };
        _glow.Gradient = new() { Colors = [SunLight with { A = .6f }, SunLight with { A = 0 }], Offsets = [.17f, 1] };
        float[][] shapes = tables.Read<JsonDocument>("places/lands").RootElement.GetProperty("clouds").GetProperty("boxes").Deserialize<float[][]>()!;
        AddChild(_clouds = new(pictures, Enumerable.Range(0, Clouds).Where(cloud => Outline.Chance(cloud, 5, 31) < Clear).OrderBy(cloud => cloud % 2).Select(cloud => Cloud(cloud, shapes)), null));
    }

    public void Look(Vector2 page, float sharpness)
    {
        float scale = page.X / PageWide;
        _clouds.Scale = new(scale, scale);
        _clouds.Look(new(Vector2.Zero, page / scale), scale * sharpness);
        if (_page == page) return;
        _page = page;
        QueueRedraw();
    }

    public override void _Draw()
    {
        float scale = _page.X / PageWide;
        DrawTextureRect(_colours, new(0, 0, _page.X, Reach * scale), false);
        DrawRect(new(0, Reach * scale, _page.X, _page.Y), _colours.Gradient.GetColor(2));
        const float Glow = 180, Wide = 40;
        DrawTextureRect(_glow, new((Sun - new Vector2(Glow, Glow)) * scale, new Vector2(Glow, Glow) * 2 * scale), false);
        DrawCircle(Sun * scale, Wide * scale, SunItself, antialiased: true);
    }

    // Two banks: a near one of large clouds, high up, and a far one of small ones, lower down.
    private static Stroke Cloud(int cloud, float[][] shapes)
    {
        float Chance(int what) => Outline.Chance(cloud, 5, what);
        bool isNear = cloud % 2 == 1;
        float[] shape = shapes[(int)(Chance(32) * shapes.Length)];
        float size = isNear ? .75f + Chance(33) * .65f : .32f + Chance(33) * .3f;
        Vector2 at = new(Chance(34) * 1900 - 200, isNear ? 20 + Chance(35) * 120 : 150 + Chance(35) * 120);
        return new("land/clouds", new(at, new Vector2(shape[2], shape[3]) * size), Chance(36) < .5f, Colors.White, null, new(shape[0], shape[1], shape[2], shape[3]));
    }
}
