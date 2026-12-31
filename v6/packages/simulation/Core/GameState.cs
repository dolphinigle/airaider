namespace Misfits.Core;

/// <summary>The whole game at one moment. Never changed: a change makes a new one that shares every untouched part.</summary>
public sealed class GameState
{
    private static long _stamps;
    private readonly object?[] _parts;

    private GameState(ulong seed, object?[] parts)
    {
        Seed = seed;
        _parts = parts;
    }

    public ulong Seed { get; }
    /// <summary>Tells one state from another without keeping it alive.</summary>
    internal long Stamp { get; } = Interlocked.Increment(ref _stamps);

    internal static GameState Start(ulong seed, IReadOnlyCollection<Part> parts)
    {
        object?[] all = new object?[parts.Max(part => part.Place) + 1];
        foreach (Part part in parts) all[part.Place] = part.Start;
        return new(seed, all);
    }

    internal object Get(Part part) =>
        (part.Place < _parts.Length ? _parts[part.Place] : null) ?? throw new InvalidOperationException($"No module has added the part '{part.Name}'.");

    internal T Get<T>(Part<T> part) where T : class => (T)Get((Part)part);

    internal GameState With(Part part, object value)
    {
        if (ReferenceEquals(Get(part), value)) return this;
        object?[] next = [.. _parts];
        next[part.Place] = value;
        return new(Seed, next);
    }
}
