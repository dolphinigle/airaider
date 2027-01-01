using System.Collections;
using System.Collections.Concurrent;

namespace Misfits.Core;

/// <summary>True or false about the game, written in content. The module that knows adds the word.</summary>
public abstract record Condition
{
    private static readonly ConcurrentDictionary<Type, System.Reflection.PropertyInfo[]> RoleFields = [];

    /// <summary>It is about a fact of this kind, and true only while that is being told: whoever waits for it is called by that.</summary>
    protected internal virtual string? IsAbout => null;

    /// <summary>Everybody it speaks of.</summary>
    internal virtual IEnumerable<IRole> Roles => RoleFields
        .GetOrAdd(GetType(), type => [.. type.GetProperties().Where(property => typeof(IRole).IsAssignableFrom(property.PropertyType))])
        .Select(property => (IRole)property.GetValue(this)!);
}

public sealed record AnyOf(Seq<Condition> These) : Condition
{
    internal override IEnumerable<IRole> Roles => These.SelectMany(one => one.Roles);
}

public sealed record Not(Condition That) : Condition
{
    internal override IEnumerable<IRole> Roles => That.Roles;
}

/// <summary>A fact of this kind was just told, and its fields fit. So no module needs a word for each deed.</summary>
public sealed record Told(string Fact, Seq<FieldRule> Fields) : Condition
{
    // Whoever the fact names is put on the sheet by it, so nobody has to be found first.
    internal override IEnumerable<IRole> Roles => [];

    /// <summary>The cast with everybody the fact names, or nothing when it is another fact.</summary>
    internal Cast? Match(Cast cast)
    {
        if (cast.Told is not { } fact || fact.GetType().Name != Fact) return null;
        foreach (FieldRule rule in Fields)
        {
            object? value = rule.In(fact);
            if (rule.Is == Comparison.StandsAt)
            {
                IRole role = (IRole)rule.Value;
                if (value is null || cast.Find(role) is { } other && !other.Equals(value)) return null;
                cast = cast.With(role, value);
            }
            else if (!rule.Fits(value)) return null;
        }
        return cast;
    }
}

public enum Comparison { Same, AtLeast, AtMost, StandsAt, IsThere, IsA, Some }

/// <summary>What one field of a told fact has to be.</summary>
/// <param name="Field">Or what lies in it, as deep as need be: "Quest.Difficulty".</param>
/// <param name="Value">With IsThere whether it is, with IsA its kind, with Some what has to be so of one of them.</param>
public sealed record FieldRule(string Field, Comparison Is, object Value)
{
    /// <summary>Nothing too when what it would lie in isn't there.</summary>
    internal object? In(object whole) => Field.Contains('.') ? Field.Split('.').Aggregate((object?)whole, In) : In(whole, Field);

    private static object? In(object? within, string name) => within?.GetType().GetProperty(name)!.GetValue(within);

    internal bool Fits(object? value) => Is switch
    {
        Comparison.AtLeast => value is IComparable number && number.CompareTo(Value) >= 0,
        Comparison.AtMost => value is IComparable number && number.CompareTo(Value) <= 0,
        Comparison.IsThere => value is not null == (bool)Value,
        Comparison.IsA => value is not null && (OfKind)Value is var asked && value.GetType() == asked.Kind && asked.Fields.All(rule => rule.Fits(rule.In(value))),
        Comparison.Some => value is IEnumerable all && all.Cast<object>().Any(one => ((Seq<FieldRule>)Value).All(rule => rule.Fits(rule.In(one)))),
        _ => Value.Equals(value),
    };
}

/// <summary>It is of this kind, and its own fields are so.</summary>
public sealed record OfKind(Type Kind, Seq<FieldRule> Fields);
