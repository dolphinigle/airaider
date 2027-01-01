using Godot;

namespace Misfits.Game.Effects;

/// <summary>
/// Shows every effect of the game (docs/design/particles.md section 7): fort, quest, fight and menus each hold one where their effects lie, and say what, where
/// and how strong. It knows kinds and no buildings, enemies or abilities. It decides nothing, and its dice are never the rules'.
/// </summary>
public sealed partial class EffectPlayer : Node2D
{
    private readonly List<Playing> _all = [];
    private readonly Node2D _ground = new(), _air = new();

    public EffectPlayer()
    {
        AddChild(_ground);
        AddChild(_air);
    }

    /// <summary>How fast everything goes: 0 stands still, 2 is double speed.</summary>
    public double Speed { get; set; } = 1;
    public double Now { get; private set; }
    public int Bits => _all.Sum(one => one.Bits);

    public Playing? Play(Effect what)
    {
        // A kind that isn't here, or that only a painting can have: nothing is shown, and nothing breaks.
        if (!Looks.Of.TryGetValue(what.Kind, out Look? look) || look.For(what).Length == 0) return null;
        if (!what.IsBlow && Bits >= EffectLimits.Most) return null;
        Playing playing = new(what, Now, _ground, _air);
        _all.Add(playing);
        return playing;
    }

    /// <summary>It goes out by itself: no new bits come.</summary>
    public void End(Playing playing) => playing.End(Now);

    public void Clear()
    {
        foreach (Playing playing in _all) playing.Free();
        _all.Clear();
    }

    public override void _Process(double delta)
    {
        Now += delta * Speed;
        for (int at = _all.Count - 1; at >= 0; at--)
        {
            Playing playing = _all[at];
            if (playing.IsOver(Now))
            {
                playing.Free();
                _all.RemoveAt(at);
            }
            else if (Speed > 0) playing.Show(Now);
        }
    }
}

/// <summary>How much may be on the screen at once (docs/design/v6-media.md part 6).</summary>
internal static class EffectLimits
{
    public const int Most = 2_000;
}
