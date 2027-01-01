using Misfits.Core;
using Misfits.Factions;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Units;

namespace Misfits.Events;

/// <summary>The newspaper tells of it, and all that it does is done.</summary>
public sealed record EventCame(Id<NewsStory> Story) : Fact;

/// <summary>What an event did to a number holds no longer.</summary>
public sealed record EventWoreOff(Running What) : Fact;

/// <summary>Raiders stand before the fort.</summary>
public sealed record RaidCame(Id<Quest> Card, Key<EnemyKind> By) : Fact;

/// <summary>They attack at the end of this week.</summary>
public sealed record RaidWarned(Key<EnemyKind> By) : Fact;

/// <summary>A faction that we are in debt to sends its soldiers.</summary>
public sealed record CollectorsCame(Id<Quest> Card, Key<Faction> Of) : Fact;

/// <summary>Nobody has beaten them, so next week they take what they came for.</summary>
/// <param name="By">Raiders, or the soldiers of whoever collects.</param>
/// <param name="Takes">In gold.</param>
public sealed record FortFell(Key<EnemyKind> By, Amount Takes) : Fact;

/// <param name="Morale">What every merc feels about it, in the points of a mood.</param>
public sealed record FortPlundered(Key<EnemyKind> By, Amount Wanted, Amount Taken, Amount Morale) : Fact;

public sealed record UnitRanAway(Id<Unit> Unit, Id<Quest> Card) : Fact;

/// <summary>Who ran away is back behind our walls.</summary>
public sealed record UnitCaughtAgain(Id<Unit> Unit) : Fact;
