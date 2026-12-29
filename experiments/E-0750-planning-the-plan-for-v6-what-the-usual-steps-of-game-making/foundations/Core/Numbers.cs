namespace Misfits.Core;

/// <summary>Points at one thing in the game: a unit, a room, a quest.</summary>
public readonly record struct Id<T>(int N) : IComparable<Id<T>>
{
    public int CompareTo(Id<T> other) => N.CompareTo(other.N);
    public override string ToString() => $"{typeof(T).Name}#{N}";
}

/// <summary>Points at one row of a content table: a good, a trait, a building.</summary>
public readonly record struct Key<T>(string Name) : IComparable<Key<T>>
{
    public int CompareTo(Key<T> other) => string.CompareOrdinal(Name, other.Name);
    public override string ToString() => Name;
}

/// <summary>What the player has or sees, kept in hundredths.</summary>
public readonly record struct Amount(long Hundredths) : IComparable<Amount>
{
    public static readonly Amount Zero = new(0);
    public static Amount Of(long whole) => new(whole * 100);
    public static Amount operator +(Amount a, Amount b) => new(a.Hundredths + b.Hundredths);
    public static Amount operator -(Amount a, Amount b) => new(a.Hundredths - b.Hundredths);
    public static Amount operator *(Amount a, Share s) => new(Rounding.Divide((Int128)a.Hundredths * s.Parts, Share.Whole));
    public static bool operator <(Amount a, Amount b) => a.Hundredths < b.Hundredths;
    public static bool operator >(Amount a, Amount b) => a.Hundredths > b.Hundredths;
    public int CompareTo(Amount other) => Hundredths.CompareTo(other.Hundredths);
    public override string ToString() => $"{Hundredths / 100}.{Math.Abs(Hundredths % 100):00}";
}

/// <summary>A share or a rate, kept in hundred-thousandths: 100 % is 100,000.</summary>
public readonly record struct Share(long Parts)
{
    public const long Whole = 100_000;
    public static readonly Share None = new(0), All = new(Whole);
    public static Share Percent(long p) => new(p * 1000);
    public static Share operator +(Share a, Share b) => new(a.Parts + b.Parts);
    public static Share operator *(Share a, Share b) => new(Rounding.Divide((Int128)a.Parts * b.Parts, Whole));
}

/// <summary>The one place where anything is rounded: half away from zero.</summary>
public static class Rounding
{
    public static long Divide(Int128 a, long by)
    {
        Int128 half = by / 2;
        return (long)((a >= 0 ? a + half : a - half) / by);
    }
}

/// <summary>Our own dice. The same game, purpose, subject and count always throw the same. A class: whoever is given the dice goes on where the last one stopped.</summary>
public sealed class Dice(ulong seed, string purpose, long subject, long count)
{
    private ulong _s = Mix(Mix(Mix(seed ^ Hash(purpose)) ^ (ulong)subject) ^ (ulong)count);

    public int Below(int n)
    {
        ulong limit = ulong.MaxValue - ulong.MaxValue % (ulong)n, x;
        do x = Next(); while (x >= limit);
        return (int)(x % (ulong)n);
    }
    public bool Chance(Share s) => Below((int)Share.Whole) < s.Parts;

    private ulong Next() => Mix(_s += 0x9E3779B97F4A7C15);
    private static ulong Mix(ulong z)
    {
        z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9;
        z = (z ^ (z >> 27)) * 0x94D049BB133111EB;
        return z ^ (z >> 31);
    }
    private static ulong Hash(string s) { ulong h = 14695981039346656037; foreach (char c in s) h = (h ^ c) * 1099511628211; return h; }
}

/// <summary>A list that is equal to another when its rows are.</summary>
public sealed class Seq<T>(IEnumerable<T> rows) : IReadOnlyList<T>, IEquatable<Seq<T>>
{
    private readonly T[] _rows = [.. rows];
    public T this[int i] => _rows[i];
    public int Count => _rows.Length;
    public bool Equals(Seq<T>? o) => o is not null && _rows.AsSpan().SequenceEqual(o._rows);
    public override bool Equals(object? o) => Equals(o as Seq<T>);
    public override int GetHashCode() => _rows.Length;
    public IEnumerator<T> GetEnumerator() => ((IEnumerable<T>)_rows).GetEnumerator();
    System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => _rows.GetEnumerator();
}

/// <summary>A table sorted by something, for picking from. Only the picks are compared, never the whole.</summary>
public sealed class Index<TKey, TValue>(IEnumerable<TValue> rows, Func<TValue, TKey> by) where TKey : notnull
{
    private readonly ILookup<TKey, TValue> _rows = rows.ToLookup(by);
    public Seq<TValue> At(TKey key) => new(_rows[key]);
}
