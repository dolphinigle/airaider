using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Finds;

public sealed record OpenFinds(Seq<Id<Find>> Finds) : Command;

/// <summary>A recruit who waits is one of us.</summary>
public sealed record Hire(Id<Unit> Unit) : Command;

/// <summary>A captive who waits goes to the pens.</summary>
public sealed record Capture(Id<Unit> Unit) : Command;

/// <summary>They go at the end of the week.</summary>
public sealed record TurnAway(Seq<Id<Unit>> Units) : Command;

public sealed record UndoTurnAway(Seq<Id<Unit>> Units) : Command;

/// <summary>What a building's notice asks for from now on.</summary>
public sealed record SetWish(Key<BuildingKind> Building, Wish Wish) : Command;
