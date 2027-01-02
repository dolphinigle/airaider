using Godot;

namespace Misfits.Game.Battle;

/// <summary>What was shot or thrown, as it lands (D-1103 points 4455, 4462; E-0792): an arrow sticks and quivers, an egg bursts, a wolf bites. It hangs on whom it struck, and fades.</summary>
internal sealed partial class Stuck : Node2D
{
    /// <summary>In seconds.</summary>
    private const float Stays = .6f, GhostStays = .3f, Fades = .35f, Grows = .08f;
    // Centimetres.
    private const float Inside = 5, Over = 12, Snaps = 4;
    private readonly Missiles.Shown _drawn;
    private readonly Actor _one;
    private readonly Vector2 _from;
    private readonly float _angle, _goes, _centimetre;
    private float _large = 1;

    /// <param name="at">Where it lands.</param>
    /// <param name="way">The way it flew.</param>
    /// <param name="colour">Of its magic. White: as it is drawn.</param>
    public Stuck(Missiles.Shown drawn, Actor one, Vector2 at, Vector2 way, Color colour, float centimetre)
    {
        (_drawn, _one, _from, _goes, _centimetre) = (drawn, one, at - one.Above, way.X < 0 ? -1 : 1, centimetre);
        _angle = drawn.Thing.IsOver ? 0 : way.Angle();
        (Modulate, TextureFilter) = (colour, TextureFilterEnum.LinearWithMipmaps);
        Scale = drawn.Thing.IsOver ? new(_goes, 1) : new(1, _goes);
        Pass(0);
    }

    public static float For(Missiles.Thing thing) => (thing.IsPale ? GhostStays : Stays) + Fades;

    /// <param name="seconds">Since it landed.</param>
    public void Pass(float seconds)
    {
        Missiles.Thing thing = _drawn.Thing;
        float snaps = thing.IsPale ? Snaps * MathF.Exp(-seconds * 14) : 0;
        Position = _one.Above + _from + new Vector2(_goes * _centimetre * ((thing.IsOver ? Over : Inside) + snaps), 0);
        Rotation = _angle + (thing.IsOver || thing.IsPale ? 0 : MathF.Sin(seconds * 70) * .09f * MathF.Exp(-seconds * 9));
        _large = thing.IsOver ? .7f + .3f * Math.Min(1, seconds / Grows) : 1;
        Modulate = Modulate with { A = 1 - Math.Clamp((seconds - For(thing) + Fades) / Fades, 0, 1) };
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_drawn.Hit is not { Texture: { } open } picture) return;
        // As large as it flew; its right edge is what went in.
        Vector2 size = (Vector2)picture.Size * (_drawn.Thing.Long * _centimetre / _drawn.Flying.Size.X * _drawn.Thing.Hits * _large);
        DrawTextureRect(open, new(_drawn.Thing.IsOver ? -size / 2 : new(-size.X, -size.Y / 2), size), false);
    }
}
