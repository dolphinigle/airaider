using Misfits.Game.Battle;

namespace Misfits.Game.Playback;

/// <summary>How what is played goes on: by itself or press by press, how fast, or not at all for now.</summary>
internal sealed class Pace
{
    public static readonly IReadOnlyList<int> Speeds = [1, 2, 4];

    /// <summary>Goes on by itself. Otherwise whatever there is to read waits for a press.</summary>
    public bool IsAuto { get; set; } = true;
    public int Speed { get; set; } = Speeds[0];
    public bool IsPaused { get; set; }

    /// <summary>How far the time goes on.</summary>
    /// <param name="seconds">Since the last picture.</param>
    /// <param name="rate">How fast the scene itself goes.</param>
    public double Of(double seconds, Timeline time, double rate = 1)
    {
        if (IsPaused) return 0;
        double on = seconds * Speed * rate;
        return IsAuto || time.StepEnds is not { } ends ? on : Math.Clamp(ends - time.Now, 0, on);
    }
}
