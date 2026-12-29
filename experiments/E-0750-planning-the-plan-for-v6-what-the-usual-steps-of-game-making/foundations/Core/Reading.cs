using System.Collections;
using System.Collections.Immutable;
namespace Misfits.Core;

/// <summary>A number or a view worked out from the state. Kept until something it read has changed.</summary>
public abstract class Derived(string name) { public string Name => name; }
public sealed class Derived<TKey, TValue> : Derived where TKey : notnull
{
    private readonly Func<Reading, TKey, TValue> _work;
    public Derived(string name, Func<Reading, TKey, TValue> work) : base(name)
    {
        // An array or a list never equals its successor, and a lazy one is read too late to be noted.
        Type t = typeof(TValue);
        if (t != typeof(string) && typeof(IEnumerable).IsAssignableFrom(t) && !(t.IsGenericType && t.GetGenericTypeDefinition() == typeof(Seq<>)))
            throw new ArgumentException($"{name}: a derived list is a Seq.");
        _work = work;
    }
    internal TValue Work(Reading r, TKey key) => _work(r, key);
}

/// <summary>The only way to read the state. Notes what each derived value read, so nobody has to say when it is out of date. One thread each.</summary>
public sealed class Reading(Rules rules, GameState state)
{
    private readonly Stack<Entry?> _open = new(); // null: nobody is noting
    private Scope _scope = new(null, 0);

    public Rules Rules => rules;
    internal GameState State { get; private set; } = state;
    /// <summary>How many values were worked out, for tests and for finding what is slow.</summary>
    public int Worked { get; private set; }

    public T Of<T>(Part<T> part) where T : class { T now = State.Get(part); Note(new PartRead(part, now)); return now; }
    public TRow? Row<TId, TRow>(Table<TId, TRow> table, TId id) where TId : notnull where TRow : class
    {
        TRow? now = State.Get(table).GetValueOrDefault(id);
        Note(new RowRead<TId, TRow>(table, id, now));
        return now;
    }
    public TValue Get<TKey, TValue>(Derived<TKey, TValue> what, TKey key) where TKey : notnull
    {
        var at = (what, (object)key);
        if (_scope.Find(at) is not { } e || !Holds(e, at))
        {
            if (_scope.Kept.GetValueOrDefault(at) is { Busy: true }) throw new InvalidOperationException($"{what.Name} of {key} needs itself.");
            Entry fresh = new() { Busy = true };
            _scope.Kept[at] = fresh; _open.Push(fresh);
            try { fresh.Value = what.Work(this, key); fresh.Seen = State.Stamp; fresh.Busy = false; Worked++; }
            finally { _open.Pop(); if (fresh.Busy) _scope.Kept.Remove(at); }
            e = fresh;
        }
        e.Used = true;
        TValue value = (TValue)e.Value!;
        Note(new DerivedRead<TKey, TValue>(what, key, value));
        return value;
    }
    /// <summary>Drops what nobody has asked for since the last time. Once a week.</summary>
    public void Tidy() { foreach (var (at, e) in _scope.Kept.ToArray()) if (e.Used) e.Used = false; else _scope.Kept.Remove(at); }

    internal bool Idle => _open.Count == 0;
    internal void Move(GameState next) => State = next;
    /// <summary>Tries something on the side. Whatever is kept there stays there, and the real values stay as they are.</summary>
    internal T Aside<T>(Func<T> look)
    {
        if (_scope.Depth > 8) throw new InvalidOperationException("A preview that needs its own preview.");
        GameState before = State; Scope real = _scope;
        _scope = new(real, real.Depth + 1); _open.Push(null);
        T found;
        try { found = look(); } finally { _open.Pop(); _scope = real; State = before; }
        Note(new StateRead(before.Stamp)); // it may have depended on anything
        return found;
    }

    private void Note(Read read) { if (_open.TryPeek(out Entry? e)) e?.Reads.Add(read); }
    private bool Holds(Entry e, (Derived, object) at)
    {
        if (e.Seen == State.Stamp) return true;
        _open.Push(null);
        try { foreach (Read x in e.Reads) if (!x.Same(this)) return false; } finally { _open.Pop(); }
        if (_scope.Kept.GetValueOrDefault(at) == e) e.Seen = State.Stamp;
        else _scope.Kept[at] = new() { Value = e.Value, Reads = e.Reads, Seen = State.Stamp };
        return true;
    }

    private sealed class Scope(Scope? under, int depth)
    {
        public readonly Dictionary<(Derived, object), Entry> Kept = [];
        public int Depth => depth;
        public Entry? Find((Derived, object) at) => Kept.TryGetValue(at, out Entry? e) ? (e.Busy ? null : e) : under?.Find(at);
    }
    private sealed class Entry { public object? Value; public bool Busy, Used; public long Seen; public List<Read> Reads = []; }
    private abstract class Read { public abstract bool Same(Reading r); }
    private sealed class StateRead(long stamp) : Read { public override bool Same(Reading r) => r.State.Stamp == stamp; }
    private sealed class PartRead(Part part, object was) : Read { public override bool Same(Reading r) => ReferenceEquals(r.State.Parts[part], was); }
    private sealed class RowRead<TId, TRow>(Table<TId, TRow> table, TId id, TRow? was) : Read where TId : notnull where TRow : class
    { public override bool Same(Reading r) => ReferenceEquals(r.State.Get(table).GetValueOrDefault(id), was); }
    private sealed class DerivedRead<TKey, TValue>(Derived<TKey, TValue> what, TKey key, TValue was) : Read where TKey : notnull
    { public override bool Same(Reading r) => EqualityComparer<TValue>.Default.Equals(r.Get(what, key), was); }
}
