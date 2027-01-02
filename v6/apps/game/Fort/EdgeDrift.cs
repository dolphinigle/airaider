using Godot;

namespace Misfits.Game.Fort;

/// <summary>Something is carried over the fort: near the upper and lower edge the camera goes on, since a fort may be twenty storeys high. Whoever only passes there doesn't move it.</summary>
internal sealed class EdgeDrift(FortStage stage)
{
    private const float Edge = 70, Fast = 640, BeforeItBegins = .4f;
    private float _isThereFor;

    /// <param name="at">Where it hangs, on the page.</param>
    public void Holds(Vector2 at, float seconds)
    {
        Rect2 free = stage.InSight, all = stage.Layout is { } fort ? stage.OnPage(fort.Bounds) : free;
        bool isUp = at.Y < free.Position.Y + Edge && all.Position.Y < free.Position.Y, isDown = at.Y > free.End.Y - Edge && at.Y < free.End.Y && all.End.Y > free.End.Y;
        _isThereFor = at.X > free.Position.X && at.X < free.End.X && (isUp || isDown) ? _isThereFor + seconds : 0;
        if (_isThereFor > BeforeItBegins) stage.Drift(new(0, (isUp ? -Fast : Fast) * seconds));
    }
}
