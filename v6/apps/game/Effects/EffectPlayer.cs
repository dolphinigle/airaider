using Godot;

namespace Misfits.Game.Effects;

/// <summary>
/// Shows every effect of the game (docs/design/particles.md section 7): fort, quest, fight and menus each hold one where their effects lie, and say what, where
/// and how strong. It knows kinds and no buildings, enemies or abilities. It decides nothing, and its dice are never the rules'.
/// </summary>
public sealed partial class EffectPlayer : Node2D
{
    private static readonly List<EffectPlayer> OnScreen = [];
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
    /// <summary>So many lasting ones it has at most; a new one takes the oldest's place.</summary>
    public int MostLasting { get; init; } = int.MaxValue;

    public Playing? Play(Effect what)
    {
        // A kind that isn't here, or that only a painting can have: nothing is shown, and nothing breaks.
        if (!Looks.Of.TryGetValue(what.Kind, out Look? look) || look.For(what).Length == 0) return null;
        if (EffectLimits.Amount == EffectAmount.Off || !HasRoomFor(what)) return null;
        Playing playing = new(what, Now, _ground, _air);
        if (playing.IsLasting && _all.Where(one => one.IsLasting && !one.IsEnding).ToArray() is var before && before.Length >= EffectLimits.Of(MostLasting)) before[0].End(Now);
        _all.Add(playing);
        return playing;
    }

    public override void _EnterTree() => OnScreen.Add(this);
    public override void _ExitTree() => OnScreen.Remove(this);

    /// <summary>When the screen is full nothing new comes but the blow that is being struck. For that the room's own go first, then whatever lasts longest already.</summary>
    private static bool HasRoomFor(Effect what)
    {
        if (OnScreen.Sum(player => player._all.Sum(one => one.Bits)) < EffectLimits.Most) return true;
        if (!what.IsBlow) return false;
        (EffectPlayer Player, Playing One)[] lasting = [.. from player in OnScreen from one in player._all where one.IsLasting && !one.IsEnding orderby one.IsLongThere ? 0 : 1, one.Began - player.Now select (player, one)];
        if (lasting is [var first, ..]) first.One.End(first.Player.Now);
        return true;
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
