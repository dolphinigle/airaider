using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;

namespace Misfits.Game.Battle;

/// <summary>The round signs beside a health bar: the woodcuts of the marks in a fight (D-1103 points 1931, 1937).</summary>
internal sealed class LastingSigns : IDisposable
{
    public const float Side = 34;
    private readonly Dictionary<Lasting, Picture> _all;

    public LastingSigns(KitTools kit, Action changed)
    {
        _all = Enum.GetValues<Lasting>().ToDictionary(what => what, what => kit.Pictures.Show($"icons/marks-in-a-fight/{NameOf(what)}", Side / 128));
        foreach (Picture sign in _all.Values) sign.Changed += changed;
    }

    public void Print(CanvasItem on, Lasting what, Vector2 middle)
    {
        on.DrawCircle(middle, Side / 2 + 2, Colours.Ink, antialiased: true);
        on.DrawCircle(middle, Side / 2, Colours.Card, antialiased: true);
        if (_all[what].Texture is { } open) on.DrawTextureRect(open, new Rect2(middle - Vector2.One * Side / 2, Vector2.One * Side).Grow(-3), false);
    }

    public void Dispose()
    {
        foreach (Picture sign in _all.Values) sign.Dispose();
    }

    // Nobody has drawn one for taking less or for striking back: the shield says it.
    private static string NameOf(Lasting what) => what switch
    {
        Lasting.Weakened => "weakened",
        Lasting.Marked => "marked",
        Lasting.Strengthened => "strengthened",
        Lasting.Poisoned => "poisoned",
        _ => "shielded",
    };
}
