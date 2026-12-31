namespace Misfits.Core;

/// <summary>A number on its way through many factors. It keeps ten places more than an amount or a share, so that only its end is rounded: "times 1.1, times 1.5, times 2".</summary>
public readonly record struct Product
{
    private static readonly Int128 Fine = 10_000_000_000;
    private readonly Int128 _parts;

    private Product(Int128 parts) => _parts = parts;

    public static Product Of(Amount amount) => new(amount.Hundredths * Fine);

    public static Product operator +(Product a, Product b) => new(a._parts + b._parts);
    public static Product operator *(Product a, Share share) => a.Times(share.Parts, Share.Whole);
    public static Product operator /(Product a, Share share) => a.Times(Share.Whole, share.Parts);

    /// <summary>Times so many parts of a whole: 3 of 7.</summary>
    public Product Times(long parts, long of) => new(_parts * parts / of);

    public Amount ToAmount() => new(Rounding.Divide(_parts, Fine));
}
