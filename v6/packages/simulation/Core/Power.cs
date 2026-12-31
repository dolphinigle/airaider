namespace Misfits.Core;

/// <summary>
/// A share to a power that need not be whole ("the best of 11.86 throws"), in whole numbers only, so that every computer finds the same.
/// Every other root or logarithm of the game is a written-out table in content.
/// </summary>
public static class Power
{
    // Numbers here have 62 places after the point, in twos: 1.0 is One.
    private const int Places = 62;
    private const ulong One = 1UL << Places;
    private static readonly ulong[] Roots = RootsOfHalf();

    /// <summary>Of a share from none to all. The exponent is a share too: 11.86 is 1,186,000 parts.</summary>
    public static Share Of(Share share, Share exponent)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(share.Parts);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(share.Parts, Share.Whole);
        ArgumentOutOfRangeException.ThrowIfNegative(exponent.Parts);
        if (exponent.Parts == 0) return Share.All;
        if (share.Parts == 0) return Share.None;

        // share = 1/2 to the power h, so the answer is 1/2 to the power h * exponent.
        UInt128 halvings = Halvings((ulong)(((UInt128)share.Parts << Places) / Share.Whole)) * (ulong)exponent.Parts / Share.Whole;
        UInt128 whole = halvings >> Places;
        if (whole >= Places) return Share.None;
        ulong left = (ulong)(halvings & (One - 1)), result = One >> (int)whole;
        for (int i = 0; i < Places; i++)
            if ((left >> (Places - 1 - i) & 1) == 1) result = Times(result, Roots[i]);
        return new((long)(((UInt128)result * Share.Whole + One / 2) >> Places));
    }

    /// <summary>How often 1 has to be halved to get x, found one binary place after the other by squaring.</summary>
    private static UInt128 Halvings(ulong x)
    {
        int whole = 0;
        while (x <= One / 2) { x <<= 1; whole++; }
        UInt128 halvings = (UInt128)whole << Places;
        for (int i = 1; i <= Places; i++)
        {
            x = Times(x, x);
            if (x > One / 2) continue;
            x <<= 1;
            halvings += One >> i;
        }
        return halvings;
    }

    /// <summary>1/2 to the powers 1/2, 1/4, 1/8 and so on.</summary>
    private static ulong[] RootsOfHalf()
    {
        ulong[] roots = new ulong[Places];
        ulong x = One / 2;
        for (int i = 0; i < Places; i++) roots[i] = x = Root(x);
        return roots;
    }

    private static ulong Root(ulong x)
    {
        UInt128 square = (UInt128)x << Places;
        ulong root = 0;
        for (int place = Places; place >= 0; place--)
        {
            ulong more = root | 1UL << place;
            if ((UInt128)more * more <= square) root = more;
        }
        return root;
    }

    private static ulong Times(ulong a, ulong b) => (ulong)((UInt128)a * b >> Places);
}
