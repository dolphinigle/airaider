using System.Diagnostics;
using System.Globalization;

namespace Misfits.Game.Measure;

/// <summary>
/// How fast this PC is at this moment, by one small job that is always the same. Programs of low priority leave the game its core, but not the memory and the cache, which all cores share:
/// with enough of them everything here takes half as long again, and the lag test would lay that to the game.
/// </summary>
internal sealed class Yardstick
{
    /// <summary>So much longer than at its best it may take; beyond that a slow picture says nothing about the game.</summary>
    public const double Bearable = 1.25;
    private const int Places = 1 << 20, Steps = 60_000, Times = 7;
    private readonly int[] _next = new int[Places];
    private readonly string? _file = System.Environment.GetEnvironmentVariable("MISFITS_YARDSTICK");
    private double _best = double.MaxValue;
    private int _at;

    public Yardstick()
    {
        // One long round through four megabytes, each step to a place nobody can foresee.
        int[] order = [.. Enumerable.Range(0, Places)];
        new Random(1).Shuffle(order);
        for (int at = 0; at < Places; at++) _next[order[at]] = order[(at + 1) % Places];
        if (File.Exists(_file)) _best = double.Parse(File.ReadAllText(_file), CultureInfo.InvariantCulture);
    }

    /// <summary>How long it takes now, of its best ever on this PC.</summary>
    public double Now()
    {
        double[] took = [.. Enumerable.Range(0, Times).Select(_ => Once()).Order()];
        double usual = took[Times / 2];
        if (usual < _best)
        {
            _best = usual;
            if (_file is not null) File.WriteAllText(_file, _best.ToString("0.0000", CultureInfo.InvariantCulture));
        }
        return usual / _best;
    }

    private double Once()
    {
        long begun = Stopwatch.GetTimestamp();
        for (int step = 0; step < Steps; step++) _at = _next[_at];
        return Stopwatch.GetElapsedTime(begun).TotalMilliseconds;
    }
}
