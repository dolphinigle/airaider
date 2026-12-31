using System.Diagnostics;
using Godot;

namespace Misfits.Game.Measure;

/// <summary>Watches how long each frame takes, from one to the next.</summary>
public sealed partial class Frames : Node
{
    private readonly List<double> _milliseconds = [];
    private long _last;

    public override void _Process(double delta)
    {
        var now = Stopwatch.GetTimestamp();
        if (_last != 0)
            _milliseconds.Add(Stopwatch.GetElapsedTime(_last, now).TotalMilliseconds);
        _last = now;
    }

    /// <summary>What happened since the last call.</summary>
    public string Take()
    {
        var sorted = _milliseconds.Order().ToList();
        _milliseconds.Clear();
        if (sorted.Count == 0)
            return "no frame";
        var usual = sorted[sorted.Count / 2];
        return $"{sorted.Count} frames, mostly {usual:0.0} ms, longest {sorted[^1]:0.0} ms, {sorted.Count(ms => ms > usual * 1.5)} lost";
    }
}
