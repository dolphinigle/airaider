using System.Collections.Concurrent;

namespace Misfits.Session;

/// <summary>A thread that does one thing after the other beside the game, so that no picture ever waits for it.</summary>
internal sealed class Worker : IDisposable
{
    private readonly BlockingCollection<Action> _todo = [];
    private readonly Thread _thread;

    public Worker(string name)
    {
        _thread = new(() =>
        {
            foreach (Action one in _todo.GetConsumingEnumerable()) one();
        })
        { Name = name, IsBackground = true };
        _thread.Start();
    }

    /// <summary>It must handle its own errors: nobody waits here for them.</summary>
    public void Do(Action one) => _todo.Add(one);

    /// <summary>Finishes what was begun: a save that was promised is written.</summary>
    public void Dispose()
    {
        _todo.CompleteAdding();
        _thread.Join();
        _todo.Dispose();
    }
}
