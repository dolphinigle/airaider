using System.Collections.Immutable;

namespace Misfits.Core;

/// <summary>One module's piece of the state. Everybody may read it by this name.</summary>
public abstract class Part
{
    private static int _made;

    private protected Part(string name, int form, object start)
    {
        Name = name;
        Form = form;
        Start = start;
        Place = Interlocked.Increment(ref _made) - 1;
    }

    public string Name { get; }
    /// <summary>The number of its form in a save.</summary>
    public int Form { get; }
    internal object Start { get; }
    /// <summary>Where it lies in a state while the program runs. Never saved.</summary>
    internal int Place { get; }
}

public class Part<T> : Part where T : class
{
    internal Part(string name, int form, T start) : base(name, form, start) { }
}

/// <summary>A part made of rows, so that a reader can depend on one row only.</summary>
public sealed class Table<TId, TRow> : Part<ImmutableSortedDictionary<TId, TRow>> where TId : notnull where TRow : class
{
    internal Table(string name, int form) : base(name, form, ImmutableSortedDictionary<TId, TRow>.Empty) { }
}

/// <summary>The right to change a part. A pen makes its own part, so there is never a second one; its owner keeps it internal.</summary>
public sealed class Pen<T>(string name, int form, T start) where T : class
{
    public Part<T> Part { get; } = new(name, form, start);
}

public sealed class TablePen<TId, TRow>(string name, int form) where TId : notnull where TRow : class
{
    public Table<TId, TRow> Table { get; } = new(name, form);
}
