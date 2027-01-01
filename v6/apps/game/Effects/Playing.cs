using Godot;

namespace Misfits.Game.Effects;

/// <summary>An effect that is being shown. All its drawings go by one clock, which is the player's.</summary>
public sealed class Playing
{
    // What fades in and out does so in this time. Bits that are on their way may still end theirs.
    private const float Fades = .35f;
    private const int LeastStruck = 9;
    private readonly List<Drawing> _drawings = [];
    private readonly Effect _what;
    private readonly float _lasts;
    private readonly double _began;
    private readonly bool _isBurst;
    private double _ends = double.MaxValue;

    private sealed record Drawing(Node2D On, ShaderMaterial Look, bool IsBits);

    /// <param name="ground">What moves in the painting itself goes here, under all that flies.</param>
    internal Playing(Effect what, double now, Node2D ground, Node2D air)
    {
        (_what, _began) = (what, now);
        float seed = GD.Randf();
        Look look = Looks.Of[what.Kind];
        Color colour = what.Colour ?? new(look.Colour);
        Part[] parts = look.For(what);
        if (what.IsStruck) parts = [.. parts.Select(part => part is Bits { IsBurst: false } bits ? bits with { IsBurst = true, Many = Math.Max(LeastStruck, bits.Many * bits.Life.Y * .5f), Speed = bits.Speed + new Vector2(10, 40), From = null } : part)];
        foreach (Part part in parts)
        {
            Node2D drawing = EffectDrawings.Of(part, what, colour, seed);
            _drawings.Add(new(drawing, (ShaderMaterial)drawing.Material, part is Bits));
            _lasts = Math.Max(_lasts, part switch { Bits bits => bits.Life.Y, _ => Fades });
            Bits += part is Bits some ? EffectDrawings.CountOf(some, what) : 0;
            (part is Painted ? ground : air).AddChild(drawing);
            // The trembling air is a whole piece of the painting: under what else moves there.
            if (part is Painted { IsAll: true }) ground.MoveChild(drawing, 0);
        }
        // What only bursts, and what goes with a burst, is over by itself.
        _isBurst = Array.Exists(parts, part => part is Bits { IsBurst: true });
        if (_isBurst) _ends = now + EffectDrawings.BurstWithin;
        else if (what.For is { } seconds) _ends = now + seconds;
        Show(now);
    }

    internal double Began => _began;
    internal bool IsLongThere => _what.IsLongThere;
    /// <summary>It doesn't end by itself in a moment, as a burst does.</summary>
    internal bool IsLasting => _what.For is null && !_isBurst;
    internal bool IsEnding => _ends < double.MaxValue;

    /// <summary>How many it has at most.</summary>
    internal int Bits { get; }

    /// <summary>It goes out: nothing new comes, and what is there ends its way.</summary>
    internal void End(double now) => _ends = Math.Min(_ends, now);

    internal bool IsOver(double now) => now > _ends + _lasts;

    internal void Show(double now)
    {
        float since = (float)(now - _began), left = _ends == double.MaxValue ? -1 : (float)(_ends - _began);
        float shown = Math.Min(_what.IsLongThere ? 1 : Math.Min(1, since / Fades), left < 0 ? 1 : 1 - Math.Clamp((since - left) / Fades, 0, 1));
        foreach (Drawing drawing in _drawings)
        {
            drawing.Look.SetShaderParameter(EffectDrawings.Now, since);
            if (drawing.IsBits) drawing.Look.SetShaderParameter(EffectDrawings.Ends, left);
            else drawing.Look.SetShaderParameter(EffectDrawings.Shown, shown);
        }
    }

    internal void Free()
    {
        foreach (Drawing drawing in _drawings) drawing.On.QueueFree();
    }
}
