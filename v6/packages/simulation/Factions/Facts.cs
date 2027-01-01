using Misfits.Core;
using Misfits.Finds;

namespace Misfits.Factions;

/// <summary>More favour than ever before.</summary>
public sealed record StepReached(Key<Faction> Faction, Key<FavourStep> Step) : Fact;

/// <summary>It waits for its event.</summary>
public sealed record FirstReady(Key<Faction> Faction, FirstTime What) : Fact;

/// <param name="WithEvent">An event has told of it, so it is no news.</param>
public sealed record GiftCame(Key<Faction> Faction, Seq<Loot> Loot, bool WithEvent) : Fact;

public sealed record UnitCame(Key<Faction> Faction, Id<Find> Find, bool WithEvent) : Fact;

public sealed record BlueprintCame(Key<Faction> Faction, Teaches What, bool WithEvent) : Fact;

/// <summary>We won a quest for one side of their conflict.</summary>
public sealed record SideTaken(Key<Faction> For, Id<Relation> In) : Fact;

/// <summary>They like us too little to ask anything of us.</summary>
public sealed record WorkStopped(Key<Faction> Faction) : Fact;

/// <summary>They ask for something again. The first time it is an event.</summary>
public sealed record WorkAgain(Key<Faction> Faction) : Fact;

/// <summary>Not for the first time: that is an event.</summary>
public sealed record InDebtAgain(Key<Faction> Faction) : Fact;

public sealed record DebtSettled(Key<Faction> Faction) : Fact;

/// <summary>Two of them are heading for something.</summary>
public sealed record RelationBrews(Id<Relation> Relation) : Fact;

/// <summary>It begins as soon as its event is told.</summary>
public sealed record RelationDue(Id<Relation> Relation) : Fact;

/// <summary>It ends as soon as its event is told.</summary>
public sealed record RelationOver(Id<Relation> Relation) : Fact;

public sealed record RelationBegan(Id<Relation> Relation) : Fact;
