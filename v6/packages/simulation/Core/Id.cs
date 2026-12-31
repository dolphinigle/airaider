namespace Misfits.Core;

/// <summary>Points at one thing in the game: a unit, a room, a quest. A unit's id can't be used as a room's.</summary>
public readonly record struct Id<T>(int Number) : IComparable<Id<T>>, IId
{
    Type IId.Of => typeof(T);
    public int CompareTo(Id<T> other) => Number.CompareTo(other.Number);
    public override string ToString() => $"{typeof(T).Name}#{Number}";
}

/// <summary>Points at one row of content: a good, a trait, a building.</summary>
public readonly record struct Key<T>(string Name) : IComparable<Key<T>>, IKey
{
    Type IKey.Of => typeof(T);
    public int CompareTo(Key<T> other) => string.CompareOrdinal(Name, other.Name);
    public override string ToString() => Name;
}

internal interface IId
{
    int Number { get; }
    Type Of { get; }
}

internal interface IKey
{
    string Name { get; }
    Type Of { get; }
}
