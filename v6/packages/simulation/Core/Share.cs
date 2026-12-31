namespace Misfits.Core;

/// <summary>A share or a rate, kept in hundred-thousandths: 100% is 100,000.</summary>
public readonly record struct Share(long Parts) : IComparable<Share>, IComparable, IWhole<Share>
{
    public const int Whole = 100_000;
    public static readonly Share None = new(0), All = new(Whole);

    public static Share Percent(long percent) => new(percent * (Whole / 100));

    public static Share operator +(Share a, Share b) => new(a.Parts + b.Parts);
    public static Share operator -(Share a, Share b) => new(a.Parts - b.Parts);
    public static Share operator -(Share a) => new(-a.Parts);
    public static Share operator *(Share a, long times) => new(a.Parts * times);
    public static Share operator *(Share a, Share b) => new(Rounding.Divide((Int128)a.Parts * b.Parts, Whole));
    public static bool operator <(Share a, Share b) => a.Parts < b.Parts;
    public static bool operator >(Share a, Share b) => a.Parts > b.Parts;
    public static bool operator <=(Share a, Share b) => a.Parts <= b.Parts;
    public static bool operator >=(Share a, Share b) => a.Parts >= b.Parts;

    static Share IWhole<Share>.FromParts(long parts) => new(parts);
    int IComparable.CompareTo(object? other) => other is Share share ? CompareTo(share) : 1;
    public int CompareTo(Share other) => Parts.CompareTo(other.Parts);
    public override string ToString() => $"{(Parts < 0 ? "-" : "")}{Math.Abs(Parts) / 1000}.{Math.Abs(Parts) % 1000:000}%";
}
