namespace Misfits.Core;

/// <summary>The one place where anything is rounded: half away from zero, and by name the two exceptions of the game.</summary>
public static class Rounding
{
    private const int Whole = 100, Tenth = 10;

    public static long Divide(Int128 a, Int128 by)
    {
        if (by <= 0) throw new ArgumentOutOfRangeException(nameof(by));
        Int128 half = by / 2;
        return checked((long)((a >= 0 ? a + half : a - half) / by));
    }

    /// <summary>What spoils: only whole goods go bad.</summary>
    public static Amount DownToWhole(Amount amount) => new(Down(amount.Hundredths, Whole));

    /// <summary>What a battle item takes in goods.</summary>
    public static Amount UpToTenth(Amount amount) => new(-Down(-amount.Hundredths, Tenth));

    private static long Down(long hundredths, int step) => hundredths - ((hundredths % step) + step) % step;
}
