using System.Collections.Immutable;

namespace Misfits.Core;

/// <summary>Hands out dice for a purpose and what they are about: the subject, then the count. The game's own or, for an estimate, test dice.</summary>
public delegate Dice DiceBox(string purpose, params ReadOnlySpan<long> about);

/// <summary>
/// Our own dice. The same game, purpose, subject and count always throw the same, so more dice in one system never change another's.
/// A class, not a value: whoever is handed the dice goes on where the last one stopped.
/// </summary>
public sealed class Dice
{
    private const ulong Stride = 0x9E3779B97F4A7C15;
    private ulong _state;

    internal Dice(ulong seed, string purpose, ReadOnlySpan<long> about)
    {
        _state = Mix(seed ^ HashOf(purpose));
        foreach (long number in about) _state = Mix(_state + Stride ^ (ulong)number);
    }

    /// <summary>A whole number from 0 up to, not including, this one.</summary>
    public int Below(int number)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(number);
        // The last, incomplete round of numbers is thrown again, or the low ones would come a little more often.
        ulong end = ulong.MaxValue - ulong.MaxValue % (ulong)number, thrown;
        do thrown = Next(); while (thrown >= end);
        return (int)(thrown % (ulong)number);
    }

    public bool Chance(Share share) => Below(Share.Whole) < share.Parts;

    public T Pick<T>(IReadOnlyList<T> from) => from[Below(from.Count)];

    /// <summary>One of these, each as often as its weight says beside the others'.</summary>
    public T Pick<T>(IReadOnlyList<T> from, Func<T, int> weight)
    {
        int thrown = Below(from.Sum(weight)), at = 0;
        while ((thrown -= weight(from[at])) >= 0) at++;
        return from[at];
    }

    /// <summary>The same from a table of content: what, and how often.</summary>
    public T Pick<T>(ImmutableSortedDictionary<T, int> odds) where T : notnull => Pick([.. odds], one => one.Value).Key;

    /// <summary>All of them in a new order.</summary>
    public Seq<T> Shuffle<T>(IEnumerable<T> all)
    {
        T[] mixed = [.. all];
        for (int last = mixed.Length - 1; last > 0; last--)
        {
            int other = Below(last + 1);
            (mixed[last], mixed[other]) = (mixed[other], mixed[last]);
        }
        return Seq.Of<T>(mixed);
    }

    /// <summary>All of them one after the other, those of more weight likelier first. Only as many are drawn as are asked for.</summary>
    public IEnumerable<T> OneByOne<T>(IEnumerable<T> from, Func<T, int> weight)
    {
        List<(T What, int Weight)> left = [.. from.Select(one => (one, weight(one)))];
        while (left.Count > 0)
        {
            (T What, int Weight) next = Pick(left, one => one.Weight);
            yield return next.What;
            left.Remove(next);
        }
    }

    private ulong Next() => Mix(_state += Stride);

    // SplitMix64.
    private static ulong Mix(ulong z)
    {
        z = (z ^ z >> 30) * 0xBF58476D1CE4E5B9;
        z = (z ^ z >> 27) * 0x94D049BB133111EB;
        return z ^ z >> 31;
    }

    // FNV-1a: .NET's own hash of a text differs from one start to the next.
    private static ulong HashOf(string text)
    {
        ulong hash = 14695981039346656037;
        foreach (char letter in text) hash = (hash ^ letter) * 1099511628211;
        return hash;
    }
}
