using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>How large a bubble is.</summary>
public enum BubbleSize
{
    /// <summary>Beside other things: in the fort, among the prizes at home.</summary>
    Small,
    /// <summary>In a room, by somebody who stands before us.</summary>
    Middle,
    /// <summary>Over the stage of a quest (picture screens/midquest-7).</summary>
    Large,
}

/// <summary>
/// What somebody says, on cream with its tail at their mouth (C37): it grows out of the mouth, the words come one after the other, and it shrinks back. By
/// itself with <see cref="Speak"/>, or by the clock of whoever shows it.
/// </summary>
public sealed partial class SpeechBubble : Control
{
    /// <summary>How long it grows, and how long it takes to go.</summary>
    public const double Grows = .24, Goes = .14;
    private const double ShortestStay = .9, EachLetter = .034, Writes = .016;
    private const float TooFar = 1.9f;

    private sealed record Looks(TextSize Letters, float Widest, Vector2 Edge, float Line, float TailHigh, float TailWide, float Round);
    private static readonly Looks Small = new(TextSize.Strong, 400, new(24, 13), 3, 26, 28, 30), Middle = new(TextSize.Heading, 480, new(34, 18), 4, 44, 36, 42), Large = new(TextSize.Title, 820, new(46, 22), 4, 62, 44, 52);

    private readonly string _says;
    private readonly Looks _looks;
    private readonly Words _words;
    private readonly StyleBoxFlat _paper;
    /// <summary>Where its tail grows out of the paper, and where it ends.</summary>
    private Vector2 _root, _tip;

    /// <param name="widest">How wide its words may be. None: as its size says.</param>
    public SpeechBubble(string says, BubbleSize size = BubbleSize.Small, float? widest = null)
    {
        Looks looks = Of(size);
        (_says, _looks, MouseFilter) = (says, looks with { Widest = widest ?? looks.Widest }, MouseFilterEnum.Ignore);
        float natural = Words.WidthOf(says, _looks.Letters, Weight.Bold), wide = Math.Min(natural, _looks.Widest);
        _words = new(says, _looks.Letters, Weight.Bold) { Wraps = natural > _looks.Widest, Align = HorizontalAlignment.Center, Position = _looks.Edge, CustomMinimumSize = new(wide, 0), Size = new(wide, 0) };
        AddChild(_words);
        // Asked of the words themselves: what Godot remembers of it outside the tree is from before they had their width.
        Size = new(wide + 2 * _looks.Edge.X, _words._GetMinimumSize().Y + 2 * _looks.Edge.Y);
        _paper = new() { BgColor = Colours.Card, BorderColor = Colours.Ink, AntiAliasing = true, ShadowColor = Colours.Shadow, ShadowSize = 6 };
        _paper.SetBorderWidthAll((int)_looks.Line);
        _paper.SetCornerRadiusAll((int)Math.Min(_looks.Round, Size.Y / 2));
    }

    public string Says => _says;
    /// <summary>Where its tail ends, on the page.</summary>
    public Vector2 Tip => Position + _tip;

    /// <summary>So wide its words may be, that it has room there.</summary>
    public static float WidestIn(Rect2 room, BubbleSize size) => Math.Min(Of(size).Widest, room.Size.X - 2 * Of(size).Edge.X);

    /// <summary>So much it takes beside its words, with a tail at its side.</summary>
    public static float Around(BubbleSize size) => 2 * Of(size).Edge.X + Of(size).TailHigh;

    private static Looks Of(BubbleSize size) => size switch { BubbleSize.Large => Large, BubbleSize.Middle => Middle, _ => Small };

    /// <summary>How long it is there, from its first moment to its last.</summary>
    public static double Stays(string says) => Grows + ShortestStay + says.Length * EachLetter + Goes;
    /// <summary>How long the words take to come.</summary>
    public static double WritesFor(string says) => says.Length * Writes;

    /// <summary>Where it is in its life.</summary>
    /// <param name="now">Seconds since it began.</param>
    public void Live(double now)
    {
        double ends = Stays(_says) - Goes;
        float grown = now >= ends ? 1 - (float)Math.Min(1, (now - ends) / Goes) : Springs((float)Math.Min(1, now / Grows));
        // Never nothing: a thing of no size can't be drawn.
        Scale = Vector2.One * Math.Max(.01f, grown);
        _words.Written = (float)Math.Clamp((now - Grows / 2) / WritesFor(_says), 0, 1);
    }

    /// <param name="mouth">Where they speak, on the page.</param>
    /// <param name="within">What it must not leave.</param>
    public void Speak(Vector2 mouth, Rect2 within)
    {
        Stand(mouth, within);
        Live(0);
        double all = Stays(_says);
        Tween lives = CreateTween();
        lives.TweenMethod(Callable.From((double now) => Live(now)), 0.0, all, all);
        lives.TweenCallback(Callable.From(QueueFree));
    }

    /// <summary>The same for whoever lets it live and takes it away themselves.</summary>
    public void Stand(Vector2 mouth, Rect2 within)
    {
        float left = Math.Clamp(mouth.X - Size.X / 2, within.Position.X, Math.Max(within.Position.X, within.End.X - Size.X));
        Position = new Vector2(left, Math.Max(within.Position.Y, mouth.Y - Size.Y - _looks.TailHigh)).Round();
        float side = _looks.Edge.X + _looks.TailWide / 2;
        float at = Math.Clamp(mouth.X - left, side, Math.Max(side, Size.X - side));
        // At the end of its room the tail leans towards whoever speaks.
        float leans = Math.Clamp(mouth.X - left - at, -_looks.TailWide * 2, _looks.TailWide * 2);
        (_root, _tip) = (new(at, Size.Y - _looks.Line), new(at + leans, Size.Y + _looks.TailHigh - 4));
        PivotOffset = _tip;
    }

    /// <summary>To the left of whoever speaks, with its tail to the right: where they stand so large that there is no room over their head.</summary>
    /// <param name="top">Where it begins, on the page.</param>
    public void StandBeside(Vector2 mouth, float top)
    {
        Position = new Vector2(mouth.X - _looks.TailHigh - Size.X, top).Round();
        float side = _looks.Edge.Y + _looks.TailWide / 2, at = Math.Clamp(mouth.Y - top, side, Math.Max(side, Size.Y - side));
        (_root, _tip) = (new(Size.X - _looks.Line, at), mouth - Position);
        PivotOffset = _tip;
    }

    public override void _Draw()
    {
        DrawStyleBox(_paper, new(Vector2.Zero, Size));
        // The tail covers the edge where it begins, and bends a little on its way.
        Vector2 along = _tip.X > Size.X ? Vector2.Down : Vector2.Right, half = along * _looks.TailWide / 2, belly = along * _looks.TailWide * .22f;
        Vector2[] tail = [.. Curve(_root - half, _tip, belly), .. Curve(_root + half, _tip, belly).Reverse().Skip(1)];
        DrawColoredPolygon(tail, Colours.Card);
        DrawPolyline(tail, Colours.Ink, _looks.Line, true);
    }

    private static Vector2[] Curve(Vector2 from, Vector2 to, Vector2 belly)
    {
        const int Steps = 10;
        Vector2 middle = (from + to) / 2 + belly;
        return [.. Enumerable.Range(0, Steps + 1).Select(step => from.Lerp(middle, (float)step / Steps).Lerp(middle.Lerp(to, (float)step / Steps), (float)step / Steps))];
    }

    /// <summary>It grows a little too large and comes back.</summary>
    private static float Springs(float share)
    {
        float left = share - 1;
        return 1 + left * left * ((TooFar + 1) * left + TooFar);
    }
}
