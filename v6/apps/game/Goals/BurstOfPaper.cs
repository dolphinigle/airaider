using Godot;
using Misfits.Game.Kit;

namespace Misfits.Game.Goals;

/// <summary>Scraps of coloured paper: they burst up from both sides, and then it goes on falling slowly beside what there is to read.</summary>
internal sealed partial class BurstOfPaper : Node2D
{
    private const int Many = 150, InTheBurst = 90;
    private const float Wide = 1560, High = 940, Aside = 420, Starts = .62f;
    private static readonly Color[] Inks = [Colours.Stamp, Colours.Gilt, Colours.Rarity(3), Colours.Rarity(4), Colours.Good];
    private readonly Random _dice = new();
    private readonly Scrap[] _all;
    private float _was;

    private sealed class Scrap
    {
        public Vector2 At, Goes;
        public float Falls, Turns, Phase, From;
        public Color Ink;
    }

    public BurstOfPaper() => _all = [.. Enumerable.Range(0, Many).Select(number => Made(number, isLeft: number % 2 == 0))];

    public void Show(float time)
    {
        float step = Math.Min(.05f, time - _was), slows = MathF.Pow(.12f, step);
        _was = time;
        foreach (Scrap one in _all.Where(one => time >= one.From))
        {
            one.Goes = new(one.Goes.X * slows, one.Goes.Y * slows + one.Falls * (1 - slows));
            one.At += new Vector2(one.Goes.X + 26 * MathF.Cos(one.Phase + time * one.Turns * .5f), one.Goes.Y) * step;
            if (one.At.Y > High + 10) (one.At, one.Goes) = (new(AtASide(), -14), Vector2.Zero);
        }
        QueueRedraw();
    }

    public override void _Draw()
    {
        foreach (Scrap one in _all.Where(one => _was >= one.From))
        {
            float turn = one.Phase + _was * one.Turns;
            // Seen from its edge and from its face by turns.
            DrawSetTransform(one.At, turn * .6f, new(1, .3f + .7f * MathF.Abs(MathF.Cos(turn))));
            DrawRect(new(-10, -5, 20, 10), one.Ink);
        }
        DrawSetTransform(Vector2.Zero);
    }

    private Scrap Made(int number, bool isLeft)
    {
        bool isBurst = number < InTheBurst;
        return new()
        {
            At = isBurst ? new(isLeft ? 120 : Wide - 120, 640) : new(AtASide(), Between(-High, 0)),
            Goes = isBurst ? new((isLeft ? 1 : -1) * Between(60, 620), Between(-1150, -500)) : Vector2.Zero,
            Falls = Between(60, 120),
            Turns = Between(2, 5),
            Phase = Between(0, 7),
            From = isBurst ? Starts : .9f,
            Ink = Inks[number % Inks.Length],
        };
    }

    private float AtASide() => _dice.Next(2) == 0 ? Between(0, Aside) : Between(Wide - Aside, Wide);

    private float Between(float from, float to) => Mathf.Lerp(from, to, _dice.NextSingle());
}
