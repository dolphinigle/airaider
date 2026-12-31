namespace Misfits.Core;

/// <summary>The one place where anything is rounded. Half away from zero, and by name the two exceptions of the game.</summary>
public static class Rounding
{
    public static long Divide(Int128 a, long by)
    {
        Int128 half = by / 2;
        return (long)((a >= 0 ? a + half : a - half) / by);
    }
}
