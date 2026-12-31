using System.Collections.Immutable;

namespace Misfits.Core;

/// <summary>One thing a derived value has read, and whether it would still read the same.</summary>
internal abstract class Read
{
    public abstract bool IsStillSo(Reading reading);
}

/// <summary>A preview may have depended on anything.</summary>
internal sealed class ReadOfState(long stamp) : Read
{
    public override bool IsStillSo(Reading reading) => reading.State.Stamp == stamp;
}

internal sealed class ReadOfPart(Part part, object was) : Read
{
    public override bool IsStillSo(Reading reading) => ReferenceEquals(reading.State.Get(part), was);
}

internal sealed class ReadOfRow<TId, TRow>(Table<TId, TRow> table, TId id, TRow? was, ImmutableSortedDictionary<TId, TRow> rows) : Read
    where TId : notnull where TRow : class
{
    // In this table the row is known to be the same: most changes leave most tables alone, and then no row has to be looked up.
    private ImmutableSortedDictionary<TId, TRow> _rows = rows;

    public override bool IsStillSo(Reading reading)
    {
        ImmutableSortedDictionary<TId, TRow> now = reading.State.Get(table);
        if (ReferenceEquals(now, _rows)) return true;
        if (!ReferenceEquals(now.GetValueOrDefault(id), was)) return false;
        _rows = now;
        return true;
    }
}

internal sealed class ReadOfValue<TKey, TValue>(Derived<TKey, TValue> what, TKey key, TValue was) : Read where TKey : notnull
{
    public override bool IsStillSo(Reading reading) => EqualityComparer<TValue>.Default.Equals(reading.Get(what, key), was);
}
