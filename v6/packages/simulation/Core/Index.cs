namespace Misfits.Core;

/// <summary>
/// A table sorted by something, for picking from: the jobs by room. Who picks depends only on what they got, not on the whole table.
/// </summary>
public sealed class Index<TKey, TRow> where TKey : notnull
{
    private readonly Derived<TheGame, Sorted> _sorted;

    public Index(string name, Func<Reading, IEnumerable<TRow>> rows, Func<TRow, TKey> by)
    {
        _sorted = new(name, (reading, _) => new(rows(reading), by));
        Picks = new($"{name}, one pick", (reading, key) => reading.Get(_sorted).At(key));
        HasAny = new($"{name}, any at all", (reading, _) => !reading.Get(_sorted).IsEmpty);
    }

    internal Derived<TKey, Seq<TRow>> Picks { get; }
    /// <summary>Whoever would pick much, and mostly in vain, asks this first: one thing to look at again instead of many.</summary>
    internal Derived<TheGame, bool> HasAny { get; }

    private sealed class Sorted
    {
        private readonly Dictionary<TKey, List<TRow>> _rows = [];

        public Sorted(IEnumerable<TRow> rows, Func<TRow, TKey> by)
        {
            foreach (TRow row in rows)
            {
                TKey key = by(row);
                if (!_rows.TryGetValue(key, out List<TRow>? under)) _rows[key] = under = [];
                under.Add(row);
            }
        }

        public bool IsEmpty => _rows.Count == 0;

        public Seq<TRow> At(TKey key) => _rows.TryGetValue(key, out List<TRow>? under) ? under.ToSeq() : Seq<TRow>.Empty;
    }
}
