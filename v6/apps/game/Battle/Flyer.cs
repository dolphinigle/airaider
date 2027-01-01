using Godot;
using Misfits.Game.Effects;

namespace Misfits.Game.Battle;

/// <summary>What flies at the enemy (docs/design/particles.md "What flies at the enemy"): the words of the list in a few ways of being drawn.</summary>
internal sealed partial class Flyer : Node2D
{
    private enum How { Line, Ball, Tumbles, There }
    private static readonly GradientTexture1D Tail = new() { Width = 64, Gradient = new() { Colors = [new(1, 1, 1, 0), Colors.White], Offsets = [0, 1] } };
    private readonly EffectPlayer _effects = new();
    private readonly Sheet.Flies _what;
    private readonly Element _element;
    private readonly float _centimetre, _spins;
    private readonly How _how;
    private readonly Color _own;

    /// <param name="sheds">What comes off it, or null.</param>
    public Flyer(Sheet.Flies what, Element element, string? sheds, float centimetre)
    {
        (_what, _element, _centimetre, _how) = (what, element, centimetre, HowOf(what.What));
        _own = what.Colour is { } own ? new(own) : _how == How.Ball ? element.Full : new("#8a7a66");
        _spins = _how == How.Tumbles ? 14 : 0;
        AddChild(_effects);
        float wide = (_how == How.Ball ? 22 : 12) * centimetre;
        Rect2 place = new(-wide / 2, -wide / 2, wide, wide);
        if (_how == How.Ball) _effects.Play(new("glow", place.Grow(wide * .5f), centimetre) { Colour = _own, Strength = Strength.Bright });
        foreach (string kind in new[] { element.Glows, sheds }.OfType<string>().Distinct()) _effects.Play(new(kind, place, centimetre));
    }

    /// <summary>Nothing crosses the way: it is simply there, on whom it strikes.</summary>
    public static bool IsThere(Sheet.Flies what) => what.Path is "there" or "above" or "below" || HowOf(what.What) == How.There;

    /// <summary>How long it takes for the whole stage, in seconds.</summary>
    public static float Slow(Sheet.Flies what) => what.What is "bolt" or "bullet" or "lightning" or "beam" ? .16f : HowOf(what.What) == How.Line ? .26f : .46f;

    public double Speed { set => _effects.Speed = value; }

    /// <param name="share">0: where it leaves, 1: where it strikes.</param>
    public void Fly(Vector2 from, Vector2 to, float share)
    {
        float high = _what.Path == "arc" ? 130 * _centimetre : 0;
        Vector2 At(float at) => from.Lerp(to, at) + new Vector2(0, -4 * high * at * (1 - at));
        Position = At(share);
        Rotation = _how == How.Line ? (At(share + .02f) - At(share - .02f)).Angle() : share * _spins;
    }

    public override void _Draw()
    {
        float cm = _centimetre;
        switch (_how)
        {
            case How.Line:
                DrawTextureRect(Tail, new(-170 * cm, -2.2f * cm, 170 * cm, 4.4f * cm), false, _element.Pale with { A = .55f });
                DrawRect(new(-62 * cm, -.9f * cm, 62 * cm, 1.8f * cm), new("#3b2a1c"));
                DrawPrimitive([new(8 * cm, 0), new(-5 * cm, -3 * cm), new(-5 * cm, 3 * cm)], [_element.Pale, _element.Full, _element.Full], [Vector2.Zero, Vector2.Zero, Vector2.Zero]);
                break;
            case How.Ball:
                DrawCircle(Vector2.Zero, 7.5f * cm, _own, antialiased: true);
                DrawCircle(Vector2.Zero, 4.4f * cm, _element.Pale, antialiased: true);
                break;
            case How.Tumbles:
                Missiles.Draw(this, _what.What, cm, _own);
                break;
        }
    }

    private static How HowOf(string what) => what switch
    {
        "arrow" or "bolt" or "bullet" or "spear" or "shards" => How.Line,
        "ball" or "hand" or "ring" or "wave" or "beam" or "stream" or "lightning" or "cloud" or "whip" or "splash" or "creature" => How.Ball,
        "mark" or "pillar" or "spikes" => How.There,
        _ => How.Tumbles,
    };
}
