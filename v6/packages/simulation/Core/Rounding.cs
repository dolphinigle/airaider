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

    public static Amount ToWhole(Amount amount) => Amount.Of(Divide(amount.Hundredths, Whole));

    /// <summary>What spoils: only whole goods go bad. Divided and rounded in one go, from hundredths.</summary>
    public static Amount DownToWhole(Int128 hundredths, Int128 by) => by <= 0
        ? throw new ArgumentOutOfRangeException(nameof(by))
        : Amount.Of(checked((long)(hundredths / (by * Whole)) - (hundredths % (by * Whole) < 0 ? 1 : 0)));

    /// <summary>What a battle item takes in goods.</summary>
    public static Amount UpToTenth(Amount amount) => new(-Down(-amount.Hundredths, Tenth));

    private static long Down(long hundredths, int step) => hundredths - ((hundredths % step) + step) % step;
}
