using System.Collections;
using System.Runtime.CompilerServices;

namespace Misfits.Core;

/// <summary>A list that never changes and equals another when its rows do. Every list in the state or in a derived value is one.</summary>
[CollectionBuilder(typeof(Seq), nameof(Seq.Of))]
public sealed class Seq<T> : IReadOnlyList<T>, IEquatable<Seq<T>>
{
    public static readonly Seq<T> Empty = new([]);
    private readonly T[] _rows;

    internal Seq(T[] rows) => _rows = rows;

    public int Count => _rows.Length;
    public T this[int at] => _rows[at];

    public bool Equals(Seq<T>? other) => ReferenceEquals(this, other) || other is not null && _rows.AsSpan().SequenceEqual(other._rows);
    public override bool Equals(object? other) => Equals(other as Seq<T>);
    public override int GetHashCode()
    {
        int hash = _rows.Length;
        foreach (T row in _rows) hash = unchecked(hash * 31 + (row?.GetHashCode() ?? 0));
        return hash;
    }

    public ReadOnlySpan<T>.Enumerator GetEnumerator() => new ReadOnlySpan<T>(_rows).GetEnumerator();
    IEnumerator<T> IEnumerable<T>.GetEnumerator() => ((IEnumerable<T>)_rows).GetEnumerator();
    IEnumerator IEnumerable.GetEnumerator() => _rows.GetEnumerator();

    public override string ToString() => $"[{string.Join(", ", _rows)}]";
}

public static class Seq
{
    public static Seq<T> Of<T>(ReadOnlySpan<T> rows) => rows.IsEmpty ? Seq<T>.Empty : new(rows.ToArray());

    public static Seq<T> ToSeq<T>(this IEnumerable<T> rows) => rows as Seq<T> ?? Of<T>(rows.ToArray());
}
