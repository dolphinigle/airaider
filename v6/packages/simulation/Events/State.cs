using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>Something happened that the newspaper will tell of. What it brings comes only then.</summary>
/// <param name="Since">The week in which it is heard of first.</param>
/// <param name="Rank">In the queue, the lowest first.</param>
internal sealed record Waiting(Fact Of, int Since, Rank Rank);

/// <summary>In this order what came up in the same week is told. The first never waits.</summary>
internal enum Rank { Must, OfYou, BuildingOpens, EmbassyOpens, NewTier, FirstTime, MayRaid, Brewing, Begins, Ends, Epithet, Wedding, Child }

/// <summary>One event as the newspaper told it.</summary>
/// <param name="Story">Its number in the row, the first is 1.</param>
public sealed record NewsStory(Id<NewsStory> Id, int Week, Key<Event> Event, int Story)
{
    /// <summary>What it tells of. None: it came at random.</summary>
    public Fact? Of { get; init; }
    public Id<Unit>? A { get; init; }
    public Id<Unit>? B { get; init; }
    /// <summary>The child.</summary>
    public Id<Person>? C { get; init; }
    /// <summary>What else its text names: a land, another faction.</summary>
    public Seq<Slot> With { get; init; } = [];
    public Seq<Deed> Did { get; init; } = [];
    /// <summary>None: as the event's row tells it.</summary>
    public StoryInWords? InWords { get; init; }
}

/// <summary>An event as the AI tells it, with everybody's names in it.</summary>
public sealed record StoryInWords(string Title, string Text);

/// <summary>Its title, in a text. Only who reads the stories knows it.</summary>
public sealed record StoryTitle(Id<NewsStory> Story) : Said;

/// <summary>One thing that it did, for the player to read.</summary>
/// <param name="What">As the event's row says it. None: the fact behind the event brought it.</param>
/// <param name="Weeks">So long it lasts, with this one. None: it is done.</param>
public sealed record Deed(Outcome? What, Line Says, int? Weeks = null);

/// <summary>What an event did to a number of the game for some weeks.</summary>
/// <param name="Stat">Its name.</param>
/// <param name="LastWeek">In which it still holds.</param>
public sealed record Running(string Stat, Bonus Gives, int LastWeek);

/// <summary>A quest that means us harm if nobody wins it.</summary>
public abstract record Threat;

public sealed record Raiders(Key<EnemyKind> By) : Threat;

/// <summary>Soldiers of a faction that we are in debt to.</summary>
public sealed record Collectors(Key<Faction> Of) : Threat;

/// <summary>They ran away, and can still be caught.</summary>
public sealed record Runaway(Id<Unit> Unit) : Threat;

/// <param name="NextRaid">It comes in this week, or as soon after as we are worth one.</param>
/// <param name="LastEscape">None: nobody ever ran.</param>
internal sealed record Clocks(int NextRaid, int? LastEscape);

internal static class EventState
{
    public static readonly TablePen<Id<Waiting>, Waiting> Queue = new("events-waiting", 1);
    public static readonly TablePen<Id<NewsStory>, NewsStory> Told = new("events-told", 1);
    /// <summary>The week in which each was told last.</summary>
    public static readonly TablePen<Key<Event>, LastTold> LastTold = new("events-last-told", 1);
    public static readonly TablePen<Id<Running>, Running> Running = new("events-running", 1);
    /// <summary>By their quests.</summary>
    public static readonly TablePen<Id<Quest>, Threat> Threats = new("threats", 1);
    public static readonly Pen<Clocks> Clocks = new("threat-clocks", 1, new(NextRaid: 0, LastEscape: null));
}

internal sealed record LastTold(int Week);
