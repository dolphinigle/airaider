using System.Collections.Concurrent;
using Misfits.Core;
namespace Misfits.Session;

/// <summary>An answer that takes a while: the last one known, and whether a newer one is being worked out.</summary>
public sealed record Answer<T>(T? Last, bool Known, bool Working);

/// <summary>One open game. Commands go in one after another; long work runs beside it, on a reader of its own.</summary>
public sealed class GameSession : IDisposable
{
    private readonly Rules _rules;
    private readonly Reading _beside;
    private readonly BlockingCollection<Action> _work = [];
    private readonly Dictionary<object, object> _asked = [];
    private readonly Thread _thread;
    private volatile GameState _now;

    public GameSession(Rules rules, GameState start)
    {
        _rules = rules; _now = start; Reader = rules.Read(start); _beside = rules.Read(start);
        _thread = new(() => { foreach (Action a in _work.GetConsumingEnumerable()) a(); }) { IsBackground = true };
        _thread.Start();
    }
    /// <summary>For the screens. What is quick is read here.</summary>
    public Reading Reader { get; }
    public GameState Now => _now;
    public Result Do(Command c) { Result done = _rules.Apply(Reader, c); _now = done.State; return done; }

    /// <summary>For what is slow, such as a success chance. A change that has nothing to do with it does not make it start again.</summary>
    public Answer<T> Ask<TKey, T>(Derived<TKey, T> what, TKey key) where TKey : notnull
    {
        Waiting<T> w;
        lock (_asked) { if (_asked.TryGetValue((what, key), out object? old)) w = (Waiting<T>)old; else _asked[(what, key)] = w = new(); }
        lock (w)
        {
            if (!ReferenceEquals(w.For, _now) && !w.Working) { w.Working = true; _work.Add(() => Answer(what, key, w)); }
            if (w.Failed is { } e) throw new InvalidOperationException($"{what.Name} of {key} failed beside the game.", e);
            return new(w.Last, w.Known, w.Working);
        }
    }
    private void Answer<TKey, T>(Derived<TKey, T> what, TKey key, Waiting<T> w) where TKey : notnull
    {
        GameState state = _now; // whatever has come since is asked for again, at once when nothing it read has changed
        try { T value = _rules.On(_beside, state, r => r.Get(what, key)); lock (w) { w.Last = value; w.Known = true; w.For = state; w.Working = false; } }
        catch (Exception e) { lock (w) { w.Failed = e; w.Working = false; } }
    }
    private sealed class Waiting<T> { public T? Last; public bool Known, Working; public GameState? For; public Exception? Failed; }
    public void Dispose() { _work.CompleteAdding(); _thread.Join(); _work.Dispose(); }
}
