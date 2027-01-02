namespace Misfits.Core;

/// <summary>What the player has or sees, kept in hundredths.</summary>
public readonly record struct Amount(long Hundredths) : IComparable<Amount>, IComparable, IWhole<Amount>
{
    private const int PerWhole = 100;
    public static readonly Amount Zero = new(0);

    public static Amount Of(long whole) => new(whole * PerWhole);

    public static Amount operator +(Amount a, Amount b) => new(a.Hundredths + b.Hundredths);
    public static Amount operator -(Amount a, Amount b) => new(a.Hundredths - b.Hundredths);
    public static Amount operator -(Amount a) => new(-a.Hundredths);
    public static Amount operator *(Amount a, long times) => new(a.Hundredths * times);
    public static Amount operator *(Amount a, Share share) => new(Rounding.Divide((Int128)a.Hundredths * share.Parts, Share.Whole));
    public static Amount operator /(Amount a, Share share) => new(Rounding.Divide((Int128)a.Hundredths * Share.Whole, share.Parts));
    /// <summary>How much of it comes to one: XP over weeks.</summary>
    public static Amount operator /(Amount a, Amount by) => new(Rounding.Divide((Int128)a.Hundredths * PerWhole, by.Hundredths));
    public static bool operator <(Amount a, Amount b) => a.Hundredths < b.Hundredths;
    public static bool operator >(Amount a, Amount b) => a.Hundredths > b.Hundredths;
    public static bool operator <=(Amount a, Amount b) => a.Hundredths <= b.Hundredths;
    public static bool operator >=(Amount a, Amount b) => a.Hundredths >= b.Hundredths;

    /// <summary>The whole ones in it.</summary>
    public long Whole => Hundredths / PerWhole;

    /// <summary>One is 100%, a half 50%.</summary>
    public Share AsShare() => new(Hundredths * (Share.Whole / PerWhole));

    long IWhole<Amount>.Parts => Hundredths;
    static Amount IWhole<Amount>.FromParts(long parts) => new(parts);
    int IComparable.CompareTo(object? other) => other is Amount amount ? CompareTo(amount) : 1;
    public int CompareTo(Amount other) => Hundredths.CompareTo(other.Hundredths);
    public override string ToString() => $"{(Hundredths < 0 ? "-" : "")}{Math.Abs(Hundredths) / PerWhole}.{Math.Abs(Hundredths) % PerWhole:00}";
}
