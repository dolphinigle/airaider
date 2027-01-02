using System.Collections.Immutable;
using Misfits.Core;
using Misfits.Quests;

namespace Misfits.Factions;

/// <summary>What has been between a faction and us. Its favour itself lies with the stores.</summary>
public sealed record Bond
{
    public static readonly Bond New = new();

    /// <summary>The most favour they ever told us of.</summary>
    public Amount Highest { get; init; }
    /// <summary>As it was when last looked at.</summary>
    public bool BringsWork { get; init; }
    public bool IsInDebt { get; init; }
    /// <summary>Once they have said so. Then they may come whenever we are in their debt.</summary>
    public bool MayRaid { get; init; }
    public Lane Gifts { get; init; } = Lane.New;
    public Lane People { get; init; } = Lane.New;
    public Seq<First> Firsts { get; init; } = [];
    /// <summary>The week in which each came.</summary>
    public ImmutableSortedDictionary<Teaches, int> Blueprints { get; init; } = ImmutableSortedDictionary<Teaches, int>.Empty;
}

/// <summary>What a blueprint of a faction lets us do: ask for its people, or build its building higher.</summary>
public enum Teaches { People, Building }

/// <summary>What fills up, week by week.</summary>
/// <param name="HasBegun">The very first reward is or was there.</param>
/// <param name="Saved">Begun with more favour than there is now.</param>
public sealed record Lane(bool HasBegun, Reward? Now, Seq<Reward> Saved)
{
    public static readonly Lane New = new(HasBegun: false, null, []);
}

public enum RewardKind { Gift, Somebody, PeopleBlueprint, BuildingBlueprint }

/// <summary>Something that is on its way to us. What it is, nobody tells.</summary>
/// <param name="Needs">A gift so much work, anything else so many weeks.</param>
/// <param name="Has">Of that.</param>
public sealed record Reward(Key<FavourStep> Step, RewardKind Kind, Amount Needs, Amount Has)
{
    /// <summary>Of somebody.</summary>
    public Star? Star { get; init; }
}

public enum FirstKind { Quest, PeopleBlueprint, BuildingBlueprint, Recruit, Gift, MayRaid }

/// <summary>Something of a faction for the first time. An event tells of it, and brings it.</summary>
/// <param name="Step">Recruits and gifts are another thing at each.</param>
public sealed record FirstTime(FirstKind Kind, Key<FavourStep>? Step = null);

/// <param name="Held">What waits for the event.</param>
public sealed record First(FirstTime What, Reward? Held, bool IsTold);

public enum RelationStage
{
    /// <summary>It will come to it.</summary>
    Brewing,
    /// <summary>It could begin any week.</summary>
    Due,
    Running,
    /// <summary>It is over, but nobody has heard yet.</summary>
    Ending,
}

/// <summary>A war or a pact between two factions.</summary>
/// <param name="BeginsFrom">Not before this week.</param>
/// <param name="Weeks">So long it goes on.</param>
public sealed record Relation(Id<Relation> Id, Key<RelationKind> Kind, Key<Faction> A, Key<Faction> B, int BeginsFrom, int Weeks)
{
    public RelationStage Stage { get; init; }
    public int? FirstWeek { get; init; }
    public Key<Faction>? Winner { get; init; }

    public int? LastWeek => FirstWeek + Weeks - 1;
    public bool IsRunning => Stage is RelationStage.Running or RelationStage.Ending;
    public bool Has(Key<Faction> faction) => A == faction || B == faction;
    public Key<Faction> OtherThan(Key<Faction> faction) => A == faction ? B : A;
}

/// <summary>So much more of a faction's favour, or less.</summary>
public sealed record FavourChange(Key<Faction> Faction, Amount By);

/// <summary>A piece of work that a faction asks of us.</summary>
public sealed record Deal(Key<Faction> Faction)
{
    /// <summary>The war or the pact it comes from.</summary>
    public Id<Relation>? Of { get; init; }
    /// <summary>Once it is done.</summary>
    public Seq<FavourChange> Pays { get; init; } = [];
}

/// <summary>The envoy a faction has sent in the place of another.</summary>
/// <param name="Times">So many have been sent so far.</param>
internal sealed record SentEnvoy(Key<Envoy> Who, int Times);

/// <summary>What the factions want of the boards to come.</summary>
/// <param name="HadFirst">The Embassy's first quest was dealt. Once a game.</param>
/// <param name="Sure">From each of these one comes for sure.</param>
/// <param name="All">Every card is theirs.</param>
/// <param name="Wished">By the number of the card, until the board is dealt.</param>
internal sealed record NextBoard(bool HadFirst, Seq<Key<Faction>> Sure, Key<Faction>? All, ImmutableSortedDictionary<int, Deal> Wished)
{
    public static readonly NextBoard New = new(HadFirst: false, [], null, ImmutableSortedDictionary<int, Deal>.Empty);
}

/// <param name="Place">Chosen once.</param>
internal sealed record Home(Key<Place>? Place);

internal static class FactionState
{
    public static readonly Pen<Home> Home = new("home", 1, new(null));
    public static readonly TablePen<Key<Faction>, Bond> Bonds = new("factions", 1);
    public static readonly TablePen<Id<Relation>, Relation> Relations = new("between-factions", 1);
    public static readonly TablePen<Key<Faction>, SentEnvoy> Envoys = new("envoys", 1);
    public static readonly TablePen<Id<Quest>, Deal> Quests = new("quests-of-factions", 1);
    public static readonly Pen<NextBoard> Board = new("factions-next-board", 1, NextBoard.New);
}
