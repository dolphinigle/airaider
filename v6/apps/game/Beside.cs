namespace Misfits.Game;

/// <summary>
/// Work on other threads that makes things of the engine: pictures, textures, sounds. The game waits for it before it closes, because what is made while
/// the engine is being taken down ends in a crash. Nothing else may make such things beside the main thread.
/// </summary>
internal static class Beside
{
    /// <summary>So long the game waits before it closes all the same.</summary>
    public static readonly TimeSpan Longest = TimeSpan.FromSeconds(20);

    private static readonly Lock Door = new();
    private static int _working;
    private static bool _isClosed;

    /// <returns>What was made. When the game is closing already: nothing, ever; whoever waits for it goes with the game.</returns>
    public static Task<T> Make<T>(Func<T> make)
    {
        lock (Door)
        {
            if (_isClosed) return new TaskCompletionSource<T>().Task;
            _working++;
        }
        return Task.Run(() =>
        {
            try { return make(); }
            finally { lock (Door) _working--; }
        });
    }

    /// <summary>Nothing new is begun, and what is under way is waited for.</summary>
    /// <returns>Whether all of it has ended.</returns>
    public static bool Close()
    {
        lock (Door) _isClosed = true;
        return SpinWait.SpinUntil(() => { lock (Door) return _working == 0; }, Longest);
    }
}
