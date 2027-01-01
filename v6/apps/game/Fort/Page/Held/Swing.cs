using Godot;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>How somebody who is held by the scruff hangs behind the hand and swings (the numbers are E-0713's).</summary>
internal sealed class Swing
{
    private const float Follows = 34, PullsDown = 95, Calms = 6.5f, Farthest = 1.1f, FromSpeed = .055f * 1.4f, MostFromSpeed = 60 * 1.4f, FromJerk = .0016f, MostJerk = 9000;
    private float _speed, _turns;

    public Vector2 At { get; private set; }
    /// <summary>In radians.</summary>
    public float Turned { get; private set; }

    public void Begin(Vector2 at) => (At, Turned, _speed, _turns) = (at, 0, 0, 0);

    public void Follow(Vector2 hand, float seconds)
    {
        if (seconds <= 0) return;
        float before = At.X;
        At += (hand - At) * Math.Min(1, seconds * Follows);
        float speed = (At.X - before) / seconds, jerk = (speed - _speed) / seconds;
        _speed = speed;
        _turns += (-PullsDown * MathF.Sin(Turned) - Calms * _turns + Math.Clamp(speed * FromSpeed, -MostFromSpeed, MostFromSpeed) + Math.Clamp(jerk, -MostJerk, MostJerk) * FromJerk) * seconds;
        Turned = Math.Clamp(Turned + _turns * seconds, -Farthest, Farthest);
    }
}
