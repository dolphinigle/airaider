using Misfits.Core;

namespace Misfits.Session;

/// <summary>A slow value: the last one known, and whether a newer one is being worked out.</summary>
public readonly record struct Answer<T>(T? Last, bool IsKnown, bool IsBeingWorkedOut);

/// <summary>
/// Slow values such as a success chance, worked out beside the game on a reading of their own. The last answer stands until the new one is there;
/// a change that has nothing to do with it doesn't make it start again.
/// </summary>
internal sealed class Answers(Rules rules, GameState start, Action arrived) : IDisposable
{
    private readonly Reading _beside = rules.ReadBeside(start);
    private readonly Dictionary<object, object> _asked = [];
    private readonly Worker _worker = new("answers");
    private volatile GameState _now = start;

    public void MoveTo(GameState now) => _now = now;

    public Answer<T> To<TKey, T>(Derived<TKey, T> what, TKey key) where TKey : notnull
    {
        Waiting<T> waiting = _asked.TryGetValue((what, key), out object? old) ? (Waiting<T>)old : New<T>((what, key));
        lock (waiting)
        {
            if (waiting.Failed is { } fault)
            {
                waiting.Failed = null; // Said once. It is tried again when the game has changed.
                throw new InvalidOperationException($"'{what.Name}' of {key} failed beside the game.", fault);
            }
            if (!ReferenceEquals(waiting.For, _now) && !waiting.IsUnderWay)
            {
                waiting.IsUnderWay = true;
                _worker.Do(() => WorkOut(what, key, waiting));
            }
            return new(waiting.Last, waiting.IsKnown, waiting.IsUnderWay);
        }
    }

    /// <summary>Once a week: what nobody asks for any more is forgotten.</summary>
    public void DropUnused()
    {
        _asked.Clear();
        _worker.Do(_beside.DropUnused);
    }

    public void Dispose() => _worker.Dispose();

    private Waiting<T> New<T>(object at)
    {
        Waiting<T> fresh = new();
        _asked[at] = fresh;
        return fresh;
    }

    private void WorkOut<TKey, T>(Derived<TKey, T> what, TKey key, Waiting<T> waiting) where TKey : notnull
    {
        GameState state = _now;
        try
        {
            T value;
            // An answer to a question that has changed meanwhile is thrown away. If nothing it read has changed, asking again costs nothing.
            do
            {
                state = _now;
                _beside.MoveTo(state);
                value = _beside.Get(what, key);
            }
            while (!ReferenceEquals(state, _now));
            lock (waiting) (waiting.Last, waiting.IsKnown, waiting.For, waiting.IsUnderWay) = (value, true, state, false);
        }
        catch (Exception fault)
        {
            lock (waiting) (waiting.Failed, waiting.For, waiting.IsUnderWay) = (fault, state, false);
        }
        arrived();
    }

    private sealed class Waiting<T>
    {
        public T? Last;
        public bool IsKnown, IsUnderWay;
        public GameState? For;
        public Exception? Failed;
    }
}
