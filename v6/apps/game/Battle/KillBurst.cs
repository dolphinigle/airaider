using Godot;
using Misfits.Game.Effects;

namespace Misfits.Game.Battle;

/// <summary>Around the blow that fells a boss: light, a ring of sparks that widens, and golden splinters, which hang in the air while the picture is held (picture midquest-4).</summary>
internal sealed partial class KillBurst : Node2D
{
    private const float Reach = 60, Larger = 1.5f, Hangs = .2f, Falls = 2.6f;
    private readonly EffectPlayer _bits = new();

    public KillBurst()
    {
        AddChild(_bits);
        _bits.Play(new("hit/kill", new Rect2(Vector2.Zero, Vector2.Zero).Grow(Reach), BattleStage.Centimetre * Larger) { IsBlow = true });
    }

    /// <summary>0: it lands, 1: nothing of it is left.</summary>
    public float Goes { set => _bits.Speed = value switch { < .08f => 1, < .75f => Mathf.Lerp(1, Hangs, Math.Min(1, (value - .08f) / .12f)), _ => Falls }; }
}
