using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>What somebody says, on cream with its tail at their mouth (C37). It goes by itself.</summary>
public sealed partial class SpeechBubble : Control
{
    private const float Widest = 380, Edge = 16, Down = 11, TailHigh = 18, TailWide = 24, Fades = .25f;
    private const double ShortestStay = 2.6, EachLetter = .035;
    private static readonly StyleBoxFlat Look = Round();
    private readonly string _says;
    private float _mouth;

    public SpeechBubble(string says)
    {
        (_says, MouseFilter) = (says, MouseFilterEnum.Ignore);
        float natural = Words.WidthOf(says, TextSize.Plain, Weight.Bold), wide = Math.Min(natural, Widest);
        Words words = new(says, TextSize.Plain, Weight.Bold) { Wraps = natural > Widest, Align = HorizontalAlignment.Center, Position = new(Edge, Down), CustomMinimumSize = new(wide, 0), Size = new(wide, 0) };
        AddChild(words);
        // Asked of the words themselves: what Godot remembers of it outside the tree is from before they had their width.
        Size = new(wide + 2 * Edge, words._GetMinimumSize().Y + 2 * Down);
    }

    /// <param name="mouth">Where they speak, on the page.</param>
    /// <param name="within">What it must not leave.</param>
    public void Speak(Vector2 mouth, Rect2 within)
    {
        Stand(mouth, within);
        Tween goes = CreateTween();
        goes.TweenInterval(Stays(_says));
        goes.TweenProperty(this, "modulate:a", 0.0, Fades);
        goes.TweenCallback(Callable.From(QueueFree));
    }

    /// <summary>How long one reads, in seconds.</summary>
    public static double Stays(string says) => ShortestStay + says.Length * EachLetter;

    /// <summary>The same for whoever takes it away themselves.</summary>
    public void Stand(Vector2 mouth, Rect2 within)
    {
        float left = Math.Clamp(mouth.X - Size.X / 2, within.Position.X, Math.Max(within.Position.X, within.End.X - Size.X));
        Position = new Vector2(left, Math.Max(within.Position.Y, mouth.Y - Size.Y - TailHigh)).Round();
        _mouth = Math.Clamp(mouth.X - left, Edge + TailWide / 2, Size.X - Edge - TailWide / 2);
    }

    public override void _Draw()
    {
        DrawStyleBox(Look, new(Vector2.Zero, Size));
        Vector2 left = new(_mouth - TailWide / 2, Size.Y - 2), right = new(_mouth + TailWide / 2, Size.Y - 2), tip = new(_mouth, Size.Y + TailHigh - 4);
        DrawColoredPolygon([left, right, tip], Colours.Card);
        DrawPolyline([left, tip, right], Colours.Ink, 2, true);
    }

    private static StyleBoxFlat Round()
    {
        StyleBoxFlat look = new() { BgColor = Colours.Card, BorderColor = Colours.Ink, AntiAliasing = true, ShadowColor = Colours.Shadow, ShadowSize = 5 };
        look.SetBorderWidthAll(2);
        look.SetCornerRadiusAll(15);
        return look;
    }
}
