namespace Misfits.Core;

/// <summary>One derived value as it was last worked out, with everything it read.</summary>
internal sealed class Kept<TValue>(List<Read> reads)
{
    public List<Read> Reads => reads;
    public TValue Value = default!;
    /// <summary>The state it was last known to be right for.</summary>
    public long RightFor;
    public bool IsBeingWorkedOut, WasUsed;
}

/// <summary>
/// The values kept by one reader. A preview has a scope of its own on top of the real one: it may use what is kept below, and leaves nothing there.
/// </summary>
internal sealed class Scope(Scope? below)
{
    private readonly Dictionary<Derived, Shelf> _shelves = [];

    public Scope? Below => below;
    public int Depth { get; } = below is null ? 0 : below.Depth + 1;

    public Shelf<TKey, TValue> ShelfOf<TKey, TValue>(Derived<TKey, TValue> what) where TKey : notnull
    {
        if (!_shelves.TryGetValue(what, out Shelf? shelf)) _shelves[what] = shelf = new Shelf<TKey, TValue>();
        return (Shelf<TKey, TValue>)shelf;
    }

    public Kept<TValue>? FindBelow<TKey, TValue>(Derived<TKey, TValue> what, TKey key) where TKey : notnull
    {
        for (Scope? scope = below; scope is not null; scope = scope.Below)
            if (scope._shelves.TryGetValue(what, out Shelf? shelf) && ((Shelf<TKey, TValue>)shelf).Find(key) is { IsBeingWorkedOut: false } kept) return kept;
        return null;
    }

    public void DropUnused()
    {
#pragma warning disable MF1003 // Every shelf is tidied for itself: the order changes nothing.
        foreach (Shelf shelf in _shelves.Values) shelf.DropUnused();
#pragma warning restore MF1003
    }
}

/// <summary>All kept values of one kind, by their key.</summary>
internal abstract class Shelf
{
    public abstract void DropUnused();
}

internal sealed class Shelf<TKey, TValue> : Shelf where TKey : notnull
{
    private readonly Dictionary<TKey, Kept<TValue>> _values = [];

    public Kept<TValue>? Find(TKey key) => _values.GetValueOrDefault(key);
    public void Put(TKey key, Kept<TValue> kept) => _values[key] = kept;
    public void Drop(TKey key) => _values.Remove(key);

    public override void DropUnused()
    {
#pragma warning disable MF1003 // Each is dropped or not by itself: the order changes nothing.
        foreach ((TKey key, Kept<TValue> kept) in _values)
#pragma warning restore MF1003
        {
            if (!kept.WasUsed) _values.Remove(key);
            kept.WasUsed = false;
        }
    }
}
