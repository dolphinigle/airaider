namespace Misfits.Core;

/// <summary>
/// A number in the middle of a reckoning. It keeps twelve places, so that only its end is rounded: "times 1.1, times 1.5, a third of that".
/// It is good for what stays below a hundred million, and never goes into the state or a file.
/// </summary>
public readonly record struct Unrounded : IComparable<Unrounded>
{
    private const long OneHundredth = 10_000_000_000, OnePart = 10_000_000;
    private static readonly Int128 Whole = 1_000_000_000_000;
    public static readonly Unrounded Zero, One = Of(1);
    /// <summary>So little that it is only what the twelfth place left over.</summary>
    public static readonly Unrounded Dust = new(1000);

    private readonly Int128 _parts;

    private Unrounded(Int128 parts) => _parts = parts;

    public static Unrounded Of(Amount amount) => new((Int128)amount.Hundredths * OneHundredth);
    public static Unrounded Of(Share share) => new((Int128)share.Parts * OnePart);
    public static Unrounded Of(long number) => new(number * Whole);

    public static Unrounded operator +(Unrounded a, Unrounded b) => new(a._parts + b._parts);
    public static Unrounded operator -(Unrounded a, Unrounded b) => new(a._parts - b._parts);
    public static Unrounded operator *(Unrounded a, Unrounded b) => new(checked(a._parts * b._parts) / Whole);
    public static Unrounded operator /(Unrounded a, Unrounded b) => new(checked(a._parts * Whole) / b._parts);
    public static Unrounded operator *(Unrounded a, Share share) => a.Times(share.Parts, Share.Whole);
    public static Unrounded operator /(Unrounded a, Share share) => a.Times(Share.Whole, share.Parts);
    public static bool operator <(Unrounded a, Unrounded b) => a._parts < b._parts;
    public static bool operator >(Unrounded a, Unrounded b) => a._parts > b._parts;
    public static bool operator <=(Unrounded a, Unrounded b) => a._parts <= b._parts;
    public static bool operator >=(Unrounded a, Unrounded b) => a._parts >= b._parts;

    /// <summary>Times so many parts of a whole: 3 of 7.</summary>
    public Unrounded Times(long parts, long of) => new(checked(_parts * parts) / of);

    public static Unrounded Least(Unrounded a, Unrounded b) => a < b ? a : b;
    public static Unrounded Most(Unrounded a, Unrounded b) => a > b ? a : b;
    public static Unrounded Sum(IEnumerable<Unrounded> all) => all.Aggregate(Zero, (sum, one) => sum + one);

    /// <summary>To the nearest whole.</summary>
    public Amount ToWhole() => Amount.Of(Rounding.Divide(_parts, Whole));
    /// <summary>To the next whole above, unless it is one.</summary>
    public Amount UpToWhole() => Amount.Of((long)((_parts + Whole - 1) / Whole));
    public Amount ToAmount() => new(Rounding.Divide(_parts, OneHundredth));
    /// <summary>To a tenth, in one go.</summary>
    public Amount ToTenth() => new(Rounding.Divide(_parts, OneHundredth * 10) * 10);
    /// <summary>What a battle item takes in goods.</summary>
    public Amount UpToTenth() => new((long)((_parts + OneHundredth * 10 - 1) / (OneHundredth * 10)) * 10);
    public Share ToShare() => new(Rounding.Divide(_parts, OnePart));
    public int CompareTo(Unrounded other) => _parts.CompareTo(other._parts);
    public override string ToString() => ToAmount().ToString();
}
