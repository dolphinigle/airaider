using System.Diagnostics;
using System.Globalization;

namespace Misfits.Game.Measure;

/// <summary>How much of the PC's processor everything but the game has used since a moment, in cores. Programs of low priority (nice) aren't
/// counted: they give way to the game. Linux only, as the measuring is.</summary>
internal sealed class OtherPrograms
{
    /// <summary>Linux counts in hundredths of a second.</summary>
    private const double PerSecond = 100;
    private readonly long _began = Stopwatch.GetTimestamp();
    private readonly double _used = Used();

    /// <summary>The game needs three cores at once: its own work, the drawing, and a picture being opened. On a PC of four, one is left for others.</summary>
    public static double Bearable => Math.Max(1, System.Environment.ProcessorCount - 3);

    public double Cores => (Used() - _used) / Stopwatch.GetElapsedTime(_began).TotalSeconds;

    private static double Used()
    {
        // user, nice, system, idle, waiting for the disk, two kinds of interruptions
        double[] all = [.. File.ReadLines("/proc/stat").First().Split(' ', StringSplitOptions.RemoveEmptyEntries).Skip(1).Select(number => double.Parse(number, CultureInfo.InvariantCulture))];
        using Process own = Process.GetCurrentProcess();
        return (all[0] + all[2] + all[5] + all[6]) / PerSecond - own.TotalProcessorTime.TotalSeconds;
    }
}
