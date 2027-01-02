namespace Misfits.Core;

/// <summary>The one place where anything is rounded: half away from zero. What is rounded otherwise has a name that says so.</summary>
public static class Rounding
{
    private const int Whole = 100;

    public static long Divide(Int128 a, Int128 by)
    {
        if (by <= 0) throw new ArgumentOutOfRangeException(nameof(by));
        Int128 half = by / 2;
        return checked((long)((a >= 0 ? a + half : a - half) / by));
    }

    public static Amount ToWhole(Amount amount) => Amount.Of(Divide(amount.Hundredths, Whole));

    /// <summary>So many whole ones are enough for it. Nothing and less than nothing needs none.</summary>
    public static int Wholes(Amount amount) => amount <= Amount.Zero ? 0 : checked((int)((amount.Hundredths + Whole - 1) / Whole));

    /// <summary>What spoils: only whole goods go bad. Divided and rounded in one go, from hundredths.</summary>
    public static Amount DownToWhole(Int128 hundredths, Int128 by) => by <= 0
        ? throw new ArgumentOutOfRangeException(nameof(by))
        : Amount.Of(checked((long)(hundredths / (by * Whole)) - (hundredths % (by * Whole) < 0 ? 1 : 0)));
}
