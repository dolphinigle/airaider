using Misfits.Core;
using Misfits.Session;

namespace Misfits.Cli;

/// <summary>A screen as text: its name opens it, with what the picture game would pass (unit Ann). It shows the same view value.</summary>
internal abstract class Page(string name, Type key)
{
    public string Name => name;
    /// <summary>What has to be typed after the name.</summary>
    public Type Key => key;

    public abstract object? View(Reading reading, object key);

    /// <summary>The slow parts of the screen, such as a success chance. With "waits" they are told only when they are there.</summary>
    public abstract IEnumerable<string> Slow(GameSession session, object key, bool waits, Func<object?, string> says);

    public static Page<TKey, TView> Of<TKey, TView>(string name, Derived<TKey, TView> view) where TKey : notnull => new(name, view);
}

internal sealed class Page<TKey, TView>(string name, Derived<TKey, TView> view) : Page(name, typeof(TKey)) where TKey : notnull
{
    private readonly List<(string Name, Func<GameSession, TKey, (object? Last, bool IsKnown, bool IsBeingWorkedOut)> Ask)> _slow = [];

    public Page<TKey, TView> Also<T>(string name, Derived<TKey, T> slow)
    {
        _slow.Add((name, (session, key) => session.Ask(slow, key) is var answer ? (answer.Last, answer.IsKnown, answer.IsBeingWorkedOut) : default));
        return this;
    }

    public override object? View(Reading reading, object key) => reading.Get(view, (TKey)key);

    public override IEnumerable<string> Slow(GameSession session, object key, bool waits, Func<object?, string> says)
    {
        foreach ((string part, var ask) in _slow)
        {
            var answer = ask(session, (TKey)key);
            while (waits && answer.IsBeingWorkedOut)
            {
                Thread.Sleep(1);
                answer = ask(session, (TKey)key);
            }
            yield return $"{part}: {(answer.IsKnown ? says(answer.Last) : "?")}{(answer.IsBeingWorkedOut ? " (being worked out)" : "")}";
        }
    }
}
