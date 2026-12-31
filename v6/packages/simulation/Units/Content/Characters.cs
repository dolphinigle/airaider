using Misfits.Core;

namespace Misfits.Units;

/// <summary>Who somebody is: how they talk, what they stand for. Everybody has one or two.</summary>
/// <param name="Traits">It comes to who has two of these; if nobody fits, to who has one.</param>
/// <param name="Disposition">How they bear being a thrall.</param>
/// <param name="About">Who they are, for the AI and for whoever writes them.</param>
[Words("name", MayHave = ["woman"])]
public sealed record Archetype(Key<Archetype> Key, Seq<Gender> Genders, Seq<Key<Trait>> Traits, Key<Disposition> Disposition, string About) : IRow<Archetype>
{
    /// <summary>Never beside one of these.</summary>
    public Seq<Key<Trait>> Clashes { get; init; } = [];
    /// <summary>Only these; none: all.</summary>
    public Seq<Key<People>> Peoples { get; init; } = [];

    public bool Fits(Key<People> people, Gender gender) => Genders.Contains(gender) && (Peoples.Count == 0 || Peoples.Contains(people));
}

/// <summary>How a captive or thrall bears it.</summary>
[Words("name")]
public sealed record Disposition(Key<Disposition> Key, string About) : IRow<Disposition>
{
    /// <summary>Nobody comes with it; the player may choose it.</summary>
    public bool OnlyWhenPicked { get; init; }
}
