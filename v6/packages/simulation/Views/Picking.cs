using Misfits.Core;
using Misfits.Units;

namespace Misfits.Views;

/// <summary>What the player may leave in a list of people. Those of one group add up, the groups narrow each other: a merc or a thrall, and hurt.</summary>
public enum PersonFilter { Mercs, Thralls, Captives, Idle, Away, Hurt, Melee, Ranged, Magic, Spirit, Trained, Untrained }

public enum SortKind { Level, Spirits, Place, Attribute, Skill, Price, Obedience, Newest, Joined, Gain }

/// <param name="Of">Which attribute or skill.</param>
public sealed record SortBy(SortKind Kind, string? Of = null)
{
    public static readonly SortBy Level = new(SortKind.Level);
}

public enum OnlyKind { People, Gender, Mark }

/// <summary>Only who has this one trait, or is of this people.</summary>
public sealed record OnlyWho(OnlyKind Kind, string Key);

/// <summary>How a list of people is filtered and sorted. The desk keeps it, one for each list.</summary>
public sealed record PickedBy(Seq<PersonFilter> Filters, SortBy Sort)
{
    public static readonly PickedBy Everybody = new([], SortBy.Level);
    public OnlyWho? Only { get; init; }

    public PickedBy Turned(PersonFilter filter) => this with { Filters = Filters.Contains(filter) ? Filters.Where(one => one != filter).ToSeq() : [.. Filters, filter] };
}

public static class Picking
{
    /// <summary>Of every list of the company.</summary>
    public static readonly Seq<Seq<PersonFilter>> OfCompany = [[PersonFilter.Mercs, PersonFilter.Thralls], [PersonFilter.Idle, PersonFilter.Away, PersonFilter.Hurt], Fighters];
    public static readonly Seq<Seq<PersonFilter>> OfCaptives = [[PersonFilter.Trained, PersonFilter.Untrained], Fighters];

    /// <summary>Of everybody who could be taught something.</summary>
    public static readonly Seq<Seq<PersonFilter>> OfPupils = [[PersonFilter.Mercs, PersonFilter.Thralls, PersonFilter.Captives], [PersonFilter.Idle, PersonFilter.Away, PersonFilter.Hurt], Fighters];

    /// <summary>Of those who write to us.</summary>
    public static readonly Seq<Seq<PersonFilter>> OfRetired = [Fighters];

    /// <summary>Of the mercs who could go to a side quest, and of the captives somebody asks for.</summary>
    public static readonly Seq<Seq<PersonFilter>> OfLent = [[PersonFilter.Idle, PersonFilter.Hurt]], OfWanted = [[PersonFilter.Trained, PersonFilter.Untrained]];

    private static Seq<PersonFilter> Fighters => [PersonFilter.Melee, PersonFilter.Ranged, PersonFilter.Magic, PersonFilter.Spirit];

    /// <summary>In the order they are shown; the newest first is the order in which the list comes. Who lacks the skill they are sorted by comes last.</summary>
    public static Seq<PersonView> By(this Seq<PersonView> people, PickedBy by) => people
        .Where(person => by.Filters.GroupBy(GroupOf).All(group => group.Any(filter => Has(person, filter))) && (by.Only is not { } only || Is(person, only)))
        .OrderByDescending(person => Worth(person, by.Sort)).ThenBy(person => by.Sort.Kind == SortKind.Joined ? (person.Joined, person.Unit) : default).ThenBy(person => by.Sort.Kind == SortKind.Place ? person.Place?.Name ?? "" : "").ThenByDescending(person => by.Sort.Kind is SortKind.Newest ? 0 : person.Level).ToSeq();

    /// <summary>They have nothing of what the list is sorted by, so they are shown pale.</summary>
    public static bool Lacks(this PersonView person, SortBy sort) => sort.Kind == SortKind.Skill && !person.Skills.Any(skill => skill.Skill.Name == sort.Of);

    private static bool Is(PersonView person, OnlyWho only) => only.Kind switch
    {
        OnlyKind.People => person.People.Name == only.Key,
        OnlyKind.Gender => person.Gender.ToString() == only.Key,
        _ => person.Marks.Any(mark => mark.Key == only.Key),
    };

    private static bool Has(PersonView person, PersonFilter filter) => filter switch
    {
        PersonFilter.Mercs => person.Standing == Standing.Merc,
        PersonFilter.Thralls => person.Standing == Standing.Thrall,
        PersonFilter.Captives => person.Standing == Standing.Captive,
        PersonFilter.Idle => person.IsIdle,
        PersonFilter.Away => person.Stamp is { Kind: StampKind.OnQuest or StampKind.OnLoan or StampKind.Away },
        PersonFilter.Hurt => person.IsHurt,
        PersonFilter.Trained => person.Captive is { IsTrained: true },
        PersonFilter.Untrained => person.Captive is { IsTrained: false },
        _ => person.Skills.Any(skill => skill.Skill.Name.Equals(filter.ToString(), StringComparison.OrdinalIgnoreCase)),
    };

    private static int GroupOf(PersonFilter filter) => filter switch
    {
        PersonFilter.Mercs or PersonFilter.Thralls or PersonFilter.Captives => 0,
        PersonFilter.Idle or PersonFilter.Away or PersonFilter.Hurt => 1,
        PersonFilter.Trained or PersonFilter.Untrained => 2,
        _ => 3,
    };

    private static Amount Worth(PersonView person, SortBy sort) => sort.Kind switch
    {
        SortKind.Spirits => person.Spirits ?? Amount.Zero,
        SortKind.Attribute => person.Attributes.First(attribute => attribute.Attribute.Name == sort.Of).Now,
        SortKind.Gain => Amount.Of(person.Learns?.Gain ?? 0),
        // Where it is about lessons, by how far one could take it.
        SortKind.Skill when person.Learns?.Skills.FirstOrDefault(skill => skill.Skill.Name == sort.Of) is { } learns => Amount.Of(learns.UpTo ?? learns.Own),
        SortKind.Skill => person.Skills.FirstOrDefault(skill => skill.Skill.Name == sort.Of)?.Now ?? Amount.Of(-1),
        SortKind.Price => person.Captive?.Price ?? Amount.Zero,
        SortKind.Obedience => new(person.Captive?.Obedience.Parts ?? 0),
        SortKind.Place or SortKind.Newest or SortKind.Joined => Amount.Zero,
        _ => Amount.Of(person.Level * Star.Highest.Halves + person.Star.Halves),
    };
}
