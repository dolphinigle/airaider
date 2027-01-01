using Godot;

namespace Misfits.Game.Playback.Checks;

/// <summary>Soft balls of light and smoke.</summary>
internal static class Light
{
    public static readonly Texture2D White = Ball("#ffffff", "#ffe296cc"), Hot = Ball("#fffad6", "#ffc44abf"), Warm = Ball("#ffb238f2", "#f4621699"), Low = Ball("#e24012cc", "#80160a6b"), Dust = Ball("#96785a80", "#6e564242"), Smoke = Ball("#60626880", "#46485047");
    public static readonly CanvasItemMaterial Adds = new() { BlendMode = CanvasItemMaterial.BlendModeEnum.Add };

    private static GradientTexture2D Ball(string middle, string body) =>
        new() { Width = 64, Height = 64, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [new(middle), new(body), new Color(body) with { A = 0 }], Offsets = [0, .35f, 1] } };

    public static void Put(CanvasItem on, Texture2D ball, Vector2 at, float far, float clear = 1)
    {
        if (clear > 0 && far > 0) on.DrawTextureRect(ball, new(at - new Vector2(far, far), 2 * far, 2 * far), false, new(1, 1, 1, Math.Min(1, clear)));
    }
}
