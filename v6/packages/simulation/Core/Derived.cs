using System.Collections;
using System.Reflection;

namespace Misfits.Core;

/// <summary>A number or a view worked out from others. It is kept, and worked out again only when something it read has changed.</summary>
public abstract class Derived
{
    private protected Derived(string name) => Name = name;
    public string Name { get; }

    /// <summary>
    /// A number found by trying things with test dice, such as the success chance. It may only be asked for beside the game (the session's Ask):
    /// never by a preview, the forecast or a command, or its dice would find their way into the real game.
    /// </summary>
    public static Derived<TKey, TValue> Estimate<TKey, TValue>(string name, Func<Reading, DiceBox, TKey, TValue> work) where TKey : notnull =>
        new(name, (reading, key) => work(reading, TestDice, key), isEstimate: true);

    // A purpose of their own keeps them apart from every throw of the real game; the seed is no part of it, so the same question gets the same answer.
    private static Dice TestDice(string purpose, params ReadOnlySpan<long> about) => new(0, "test " + purpose, about);
}

/// <summary>Stands as the key of a value of which there is only one.</summary>
public readonly record struct TheGame;

/// <summary>It must be a pure function: it carries nothing out, keeps nothing aside, and never needs itself.</summary>
public sealed class Derived<TKey, TValue> : Derived where TKey : notnull
{
    private readonly Func<Reading, TKey, TValue> _work;

    public Derived(string name, Func<Reading, TKey, TValue> work) : this(name, work, isEstimate: false) { }

    internal Derived(string name, Func<Reading, TKey, TValue> work, bool isEstimate) : base(name)
    {
        CanBeCompared(typeof(TValue), []);
        _work = work;
        IsEstimate = isEstimate;
    }

    internal bool IsEstimate { get; }
    internal TValue Work(Reading reading, TKey key) => _work(reading, key);

    /// <summary>
    /// An array or a list never equals the one made after it, so everything above it would be worked out for nothing; and a lazy one is read
    /// too late to be noted. So a derived list is a Seq, also inside a view.
    /// </summary>
    private void CanBeCompared(Type type, HashSet<Type> seen)
    {
        // A key or an id only points at a row: what is in that row doesn't count.
        if (type == typeof(string) || typeof(IKey).IsAssignableFrom(type) || typeof(IId).IsAssignableFrom(type) || IsRowOfTheContent(type) || !seen.Add(type)) return;
        if (typeof(IEnumerable).IsAssignableFrom(type) && !IsSeq(type) && !IsRowOfTheState(type))
            throw new ArgumentException($"'{Name}' gives a {type.Name}: a derived list is a Seq.");
        foreach (Type inside in type.GetGenericArguments()) CanBeCompared(inside, seen);
        if (type.Assembly.GetName().Name!.StartsWith(nameof(Misfits), StringComparison.Ordinal) && !IsSeq(type))
            foreach (PropertyInfo property in type.GetProperties(BindingFlags.Public | BindingFlags.Instance)) CanBeCompared(property.PropertyType, seen);
    }

    private static bool IsSeq(Type type) => type.IsGenericType && type.GetGenericTypeDefinition() == typeof(Seq<>);

    // It never changes, so it is always the same object.
    private static bool IsRowOfTheContent(Type type) => type.GetInterfaces().Any(one => one.IsGenericType && one.GetGenericTypeDefinition() == typeof(IRow<>));

    // A row that hasn't changed is the same object, so what lies in it is too.
    private static bool IsRowOfTheState(Type type) => type.Namespace == "System.Collections.Immutable";
}
