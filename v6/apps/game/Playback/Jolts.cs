using Godot;

namespace Misfits.Game.Playback;

/// <summary>Something has landed in its place, or a number has grown: it swells and springs back.</summary>
internal static class Jolts
{
    private const double Takes = .38;
    private const float Swells = 1.45f;
    private static readonly StringName Rests = "rests";

    /// <param name="what">It turns on its middle.</param>
    public static void Land(Control what)
    {
        if (!what.IsInsideTree()) return;
        // A second one may come while the first still swings.
        if (!what.HasMeta(Rests)) what.SetMeta(Rests, what.Scale);
        Vector2 rests = what.GetMeta(Rests).AsVector2();
        what.Scale = rests * Swells;
        what.CreateTween().TweenProperty(what, "scale", rests, Takes).SetTrans(Tween.TransitionType.Back).SetEase(Tween.EaseType.Out);
    }
}
