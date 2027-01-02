using Godot;
using Misfits.Game.Kit;

namespace Misfits.Game.Goals;

/// <summary>Scraps of coloured paper that fall and turn, over and over, at both sides of what there is to read.</summary>
internal sealed partial class FallingPaper : Control
{
    private const int Many = 56;
    private const float Slow = 46, Fast = 104, Swing = 26, Long = 22, Short = 11, Aside = .27f;
    private static readonly Color[] Paper = [Colours.Stamp, Colours.Picked, Colours.Rarity(3), Colours.Rarity(4)];
    private readonly Scrap[] _all;
    private double _time;

    private readonly record struct Scrap(Vector2 From, float Falls, float Turns, float Phase, Color Ink);

    public FallingPaper()
    {
        MouseFilter = MouseFilterEnum.Ignore;
        ClipContents = true;
        Random dice = new();
        _all = [.. Enumerable.Range(0, Many).Select(_ => new Scrap(new(dice.NextSingle() * Aside + (dice.Next(2) == 0 ? 0 : 1 - Aside), dice.NextSingle()), Mathf.Lerp(Slow, Fast, dice.NextSingle()), Mathf.Lerp(.5f, 1.8f, dice.NextSingle()), dice.NextSingle() * MathF.Tau, Paper[dice.Next(Paper.Length)]))];
    }

    public override void _Process(double delta)
    {
        _time += delta;
        QueueRedraw();
    }

    public override void _Draw()
    {
        float time = (float)_time, high = Size.Y + 2 * Long;
        foreach (Scrap one in _all)
        {
            float turn = one.Phase + time * one.Turns;
            Vector2 at = new(one.From.X * Size.X + Swing * MathF.Sin(turn), (one.From.Y * high + time * one.Falls) % high - Long);
            // Seen from its edge and from its face by turns.
            DrawSetTransform(at, turn * .7f, new(1, .35f + .65f * MathF.Abs(MathF.Cos(turn))));
            DrawRect(new(-Long / 2, -Short / 2, Long, Short), one.Ink);
        }
        DrawSetTransform(Vector2.Zero);
    }
}
