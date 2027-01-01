namespace Misfits.Core;

/// <summary>The name of something the fort has in an amount: gold, Prestige, a good, a faction's favour. The modules say which there are.</summary>
public readonly record struct Holding(string Name) : IComparable<Holding>
{
    public int CompareTo(Holding other) => string.CompareOrdinal(Name, other.Name);
    public override string ToString() => Name;
}

/// <summary>What there is to say about something the fort can have in an amount.</summary>
/// <param name="Gold">What one is worth. None: nobody reckons it in gold.</param>
public sealed record HoldingKind(Line Name, Amount? Gold);

public sealed record Price(Holding What, Amount HowMuch);

/// <summary>What a command takes, and what it only keeps in use for as long as the thing stands (Prestige).</summary>
public sealed record Cost
{
    public static readonly Cost Nothing = new();
    public Seq<Price> Pays { get; init; } = [];
    public Seq<Price> Holds { get; init; } = [];
}
