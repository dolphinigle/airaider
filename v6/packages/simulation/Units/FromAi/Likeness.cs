using Misfits.Core;

namespace Misfits.Units;

/// <summary>How alike two names are spelled, by Ratcliff and Obershelp: twice the letters of the stretches they share, of the letters of both.</summary>
internal static class Likeness
{
    /// <returns>None: nothing shared. All: the same.</returns>
    public static Share Of(string one, string other) => one.Length + other.Length == 0 ? Share.All : new(Rounding.Divide(2 * Shared(one, other) * Share.Whole, one.Length + other.Length));

    /// <summary>The letters of the longest stretch both have, and of those before it and after it.</summary>
    private static int Shared(ReadOnlySpan<char> one, ReadOnlySpan<char> other)
    {
        (int inOne, int inOther, int length) = Longest(one, other);
        return length == 0 ? 0 : length + Shared(one[..inOne], other[..inOther]) + Shared(one[(inOne + length)..], other[(inOther + length)..]);
    }

    private static (int InOne, int InOther, int Length) Longest(ReadOnlySpan<char> one, ReadOnlySpan<char> other)
    {
        (int InOne, int InOther, int Length) longest = (0, 0, 0);
        for (int i = 0; i < one.Length; i++)
            for (int j = 0; j < other.Length; j++)
            {
                int length = one[i..].CommonPrefixLength(other[j..]);
                if (length > longest.Length) longest = (i, j, length);
            }
        return longest;
    }
}
