using System.Diagnostics;
using Misfits.Core;
using Misfits.Session;

namespace Misfits.Player;

/// <summary>Does what a button would do, and notes that somebody has done it.</summary>
internal sealed class Hands(GameSession session, Reached reached, Action<string> writes)
{
    private static readonly TimeSpan LongestAnswer = TimeSpan.FromSeconds(30);

    public Reading Now => session.Reading;

    /// <returns>Whether it could be done. A game that says no has done nothing.</returns>
    public bool Do(Command command)
    {
        Stopwatch takes = Stopwatch.StartNew();
        Result done = session.Do(command);
        reached.Took(command, takes.Elapsed);
        if (done.Refused is not null) return false;
        reached.Did(Now, command, done.Facts);
        writes($"  {command}");
        return true;
    }

    /// <summary>The first of them that can be done.</summary>
    public bool DoFirst(IEnumerable<Command> ways) => ways.Any(Do);

    public bool HasTried(Type command) => reached.HasDone(command);

    /// <summary>What is worked out beside the game, such as a chance. A person would look at the screen until it is there.</summary>
    public T? Wait<TKey, T>(Derived<TKey, T> what, TKey key) where TKey : notnull
    {
        Stopwatch takes = Stopwatch.StartNew();
        Answer<T> answer;
        while (!(answer = session.Ask(what, key)).IsKnown || answer.IsBeingWorkedOut)
        {
            if (takes.Elapsed > LongestAnswer) throw new InvalidOperationException($"'{what.Name}' of {key} is never known.");
            Thread.Sleep(1);
        }
        return answer.Last;
    }
}
