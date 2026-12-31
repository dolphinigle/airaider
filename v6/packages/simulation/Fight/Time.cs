using Misfits.Core;

namespace Misfits.Fight;

/// <summary>A moment of a fight or a while in it, in whole milliseconds.</summary>
public readonly record struct Time(int Milliseconds) : IComparable<Time>, IWhole<Time>
{
    private const int PerSecond = 1000;
    public static readonly Time Start = new(0);

    public static Time OfSeconds(int seconds) => new(seconds * PerSecond);

    public static Time operator +(Time a, Time b) => new(a.Milliseconds + b.Milliseconds);
    public static Time operator -(Time a, Time b) => new(a.Milliseconds - b.Milliseconds);
    public static Time operator *(Time a, Share share) => new((int)Rounding.Divide((Int128)a.Milliseconds * share.Parts, Share.Whole));
    public static Time operator /(Time a, Share share) => new((int)Rounding.Divide((Int128)a.Milliseconds * Share.Whole, share.Parts));
    public static bool operator <(Time a, Time b) => a.Milliseconds < b.Milliseconds;
    public static bool operator >(Time a, Time b) => a.Milliseconds > b.Milliseconds;
    public static bool operator <=(Time a, Time b) => a.Milliseconds <= b.Milliseconds;
    public static bool operator >=(Time a, Time b) => a.Milliseconds >= b.Milliseconds;

    public static Time Earlier(Time a, Time b) => a < b ? a : b;
    public static Time Later(Time a, Time b) => a > b ? a : b;

    public bool IsWholeSecond => Milliseconds % PerSecond == 0;

    /// <summary>What comes together in this while, at so much a second.</summary>
    public Unrounded Of(Amount eachSecond) => Unrounded.Of(eachSecond).Times(Milliseconds, PerSecond);

    /// <summary>What a share grows to in this while, at so much a second.</summary>
    public Share Of(Share eachSecond) => new(Rounding.Divide((Int128)eachSecond.Parts * Milliseconds, PerSecond));

    /// <summary>This moment, or the first after it, of those that come every so often.</summary>
    public Time UpTo(Time every) => new((Milliseconds + every.Milliseconds - 1) / every.Milliseconds * every.Milliseconds);

    long IWhole<Time>.Parts => Milliseconds;
    static Time IWhole<Time>.FromParts(long parts) => new(checked((int)parts));
    public int CompareTo(Time other) => Milliseconds.CompareTo(other.Milliseconds);
    public override string ToString() => $"{Milliseconds / PerSecond}.{Milliseconds % PerSecond:000} s";
}
