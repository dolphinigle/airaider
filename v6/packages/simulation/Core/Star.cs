namespace Misfits.Core;

/// <summary>How good or how bad something is, 1 to 5 in half steps: a skill, a relic, a wound, an event.</summary>
public readonly record struct Star(int Halves) : IComparable<Star>, IComparable
{
    private const int HalvesPerStar = 2;
    public static readonly Star Lowest = Of(1), Highest = Of(5);

    public static Star Of(int whole) => new(whole * HalvesPerStar);

    /// <summary>1, 1½, 2 … 5: the nine there are.</summary>
    public static readonly Seq<Star> All = Enumerable.Range(Lowest.Halves, Highest.Halves - Lowest.Halves + 1).Select(halves => new Star(halves)).ToSeq();

    public int Whole => Halves / HalvesPerStar;
    /// <summary>Among the nine, from 0: where its number stands in a list of nine.</summary>
    public int Place => Halves - Lowest.Halves;
    public bool IsHalf => Halves % HalvesPerStar != 0;

    public static bool operator <(Star a, Star b) => a.Halves < b.Halves;
    public static bool operator >(Star a, Star b) => a.Halves > b.Halves;
    public static bool operator <=(Star a, Star b) => a.Halves <= b.Halves;
    public static bool operator >=(Star a, Star b) => a.Halves >= b.Halves;

    int IComparable.CompareTo(object? other) => other is Star star ? CompareTo(star) : 1;
    public int CompareTo(Star other) => Halves.CompareTo(other.Halves);
    public override string ToString() => $"{Whole}{(IsHalf ? "½" : "")}★";
}
