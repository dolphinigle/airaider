using System.Collections.Immutable;
namespace Misfits.Core;

/// <summary>One part of the state. Everybody may read it by this name.</summary>
public abstract class Part
{
    internal Part(string name, int form) { Name = name; Form = form; }
    public string Name { get; }
    /// <summary>The number of its form in a save.</summary>
    public int Form { get; }
    internal abstract object Start { get; }
}
public class Part<T> : Part where T : class
{
    private readonly T _start;
    internal Part(string name, int form, T start) : base(name, form) => _start = start;
    internal override object Start => _start;
}
/// <summary>A part that is a table of rows, so that a reader can depend on one row only.</summary>
public sealed class Table<TId, TRow> : Part<ImmutableSortedDictionary<TId, TRow>> where TId : notnull where TRow : class
{
    internal Table(string name, int form) : base(name, form, ImmutableSortedDictionary<TId, TRow>.Empty) { }
}

/// <summary>The right to change a part. A pen makes its own part, so there is no second pen; its owner keeps it internal.</summary>
public sealed class Pen<T>(string name, int form, T start) where T : class { public Part<T> Part { get; } = new(name, form, start); }
public sealed class TablePen<TId, TRow>(string name, int form) where TId : notnull where TRow : class { public Table<TId, TRow> Table { get; } = new(name, form); }

/// <summary>The whole game at one moment. Never changed: a change makes a new one that shares every untouched part.</summary>
public sealed class GameState
{
    private static long _stamps;
    internal GameState(ulong seed, ImmutableDictionary<Part, object> parts) { Seed = seed; Parts = parts; }
    public ulong Seed { get; }
    internal ImmutableDictionary<Part, object> Parts { get; }
    /// <summary>Tells one state from another without keeping it alive.</summary>
    internal long Stamp { get; } = Interlocked.Increment(ref _stamps);
    internal T Get<T>(Part<T> part) where T : class => (T)Parts[part];
    internal GameState With(Part part, object value) => new(Seed, Parts.SetItem(part, value));
}
