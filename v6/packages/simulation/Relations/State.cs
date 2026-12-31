using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>Two people, whichever is named first: they always feel the same for each other.</summary>
public readonly record struct PairOf(Id<Unit> First, Id<Unit> Second) : IComparable<PairOf>
{
    public static PairOf These(Id<Unit> one, Id<Unit> other) => one.CompareTo(other) < 0 ? new(one, other) : new(other, one);

    public int CompareTo(PairOf other) => (First, Second).CompareTo((other.First, other.Second));

    public bool Has(Id<Unit> unit) => First == unit || Second == unit;

    public Id<Unit> Other(Id<Unit> unit) => First == unit ? Second : First;
}

public enum Status { SwornEnemies = -2, Rivals = -1, None = 0, Friends = 1, GoodFriends = 2, BestFriends = 3 }

public enum RomanceStage { Lovers, Engaged, Married, FormerLovers, FormerSpouses }

/// <summary>Where two met.</summary>
public enum MetAt { Fort, Building, Quest, Event }

/// <param name="Worth">In opinion, before it fades.</param>
public sealed record Meeting(int Week, Amount Worth, MetAt At)
{
    public Key<BuildingKind>? Building { get; init; }
    public bool WasGood => Worth > Amount.Zero;
}

/// <param name="Since">The week it began or, of a former couple, ended.</param>
public sealed record Romance(RomanceStage Stage, int Since)
{
    /// <summary>In a row in which they thought enough of each other to get engaged.</summary>
    public int WeeksHigh { get; init; }
    /// <summary>The week of the wedding. None: there is none to come, or it was told that it is due.</summary>
    public int? WeddingIn { get; init; }
    /// <summary>It was told, and isn't told again until they had better days.</summary>
    public bool InTrouble { get; init; }
    public bool IsCouple => Stage is RomanceStage.Lovers or RomanceStage.Engaged or RomanceStage.Married;
}

/// <summary>What happened between two. Without a row they are strangers.</summary>
public sealed record Pair
{
    public static readonly Pair Strangers = new();

    /// <summary>Of the last weeks, the latest last.</summary>
    public Seq<Meeting> Meetings { get; init; } = [];
    /// <summary>Not worked out: it hangs on what it was.</summary>
    public Status Status { get; init; }
    public Romance? Romance { get; init; }
    /// <summary>A former couple comes together again once and no more.</summary>
    public bool MadeUp { get; init; }
    /// <summary>The week one of them retired. While it stands here nothing between them moves.</summary>
    public int? StillSince { get; init; }

    public bool IsCouple => Romance is { IsCouple: true };
    public bool AreFriendly => IsCouple || Status > Status.None;
    public bool AreHostile => !IsCouple && Status < Status.None;
    /// <summary>They mean something to each other.</summary>
    public bool IsTie => IsCouple || Status != Status.None;
}

/// <summary>A relative who never lived here, or a child who isn't home yet.</summary>
public sealed record Outside(FullName Name, Gender Gender, Key<People> People);

/// <summary>Somebody on a family tree. Whoever leaves the company stays on it.</summary>
/// <param name="Parents">None, one or two, of any gender.</param>
public sealed record Person(Seq<Id<Person>> Parents)
{
    /// <summary>Everybody they were ever married to.</summary>
    public Seq<Id<Person>> MarriedTo { get; init; } = [];
    /// <summary>Who they are, if they were ever one of us.</summary>
    public Id<Unit>? Unit { get; init; }
    public Outside? Outside { get; init; }
    /// <summary>Of a child born here: the week it was sent away to grow up.</summary>
    public int? SentAway { get; init; }
}

internal sealed record BreakUp(int Week);

public enum ChildStage
{
    /// <summary>Thrown, and nobody knows of it yet: its event waits its turn.</summary>
    Unannounced,
    /// <summary>Their mother is pregnant or, of two of one gender, the ritual is done.</summary>
    Expected,
    Baby,
    /// <summary>Growing up among the people of one of the parents.</summary>
    Away,
}

/// <summary>A child until it comes home as a merc. It is no unit yet, so no list and no count can stumble over it.</summary>
/// <param name="Parents">They stand here also when one has left.</param>
/// <param name="Next">The week in which it goes on. None: it was told that this is due, and waits for its event.</param>
public sealed record Child(Id<Child> Id, PairOf Parents, ChildStage Stage, int? Next)
{
    /// <summary>From shortly before the birth on: who it will be.</summary>
    public Ticket? Ticket { get; init; }
    /// <summary>From the birth on: its place on the family tree.</summary>
    public Id<Person>? Person { get; init; }
    /// <summary>Who it has become, still to be met.</summary>
    public Id<Unit>? Unit { get; init; }
}

/// <summary>What the player has set their heart on, for their own person.</summary>
/// <param name="HasProposed">The wedding waits its turn.</param>
/// <param name="TriesForAChild">With the one they are married to.</param>
public sealed record Courtship(Id<Unit>? LoveInterest, bool HasProposed, bool TriesForAChild);

/// <param name="AreWanted">None: nobody in this company has any from now on.</param>
internal sealed record ChildrenSetting(bool AreWanted);

internal static class RelationState
{
    public static readonly TablePen<PairOf, Pair> Pairs = new("pairs", 1);
    public static readonly TablePen<Id<Person>, Person> Kin = new("kin", 1);
    /// <summary>The last one of each, for as long as they want no new love.</summary>
    public static readonly TablePen<Id<Unit>, BreakUp> BreakUps = new("break-ups", 1);
    public static readonly TablePen<Id<Child>, Child> Children = new("children", 1);
    public static readonly Pen<Courtship> Courtship = new("courtship", 1, new(LoveInterest: null, HasProposed: false, TriesForAChild: false));
    public static readonly Pen<ChildrenSetting> ChildrenSetting = new("children-setting", 1, new(AreWanted: true));
}
