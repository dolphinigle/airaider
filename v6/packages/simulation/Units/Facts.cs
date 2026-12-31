using Misfits.Core;

namespace Misfits.Units;

public sealed record UnitJoined(Id<Unit> Unit, Standing As, Arrival From) : Fact;

/// <param name="Was">What they were until then.</param>
public sealed record UnitLeft(Id<Unit> Unit, Standing Was, Departure By) : Fact;

public sealed record StandingChanged(Id<Unit> Unit, Standing From, Standing To) : Fact;

/// <summary>They will leave at the end of the week.</summary>
public sealed record LeavingSet(Id<Unit> Unit, Departure By) : Fact;

/// <summary>They stay after all.</summary>
public sealed record LeavingTakenBack(Id<Unit> Unit, Departure By) : Fact;

/// <summary>Nothing leads to them any more, and their rows are gone. Whoever keeps one of theirs drops it.</summary>
public sealed record UnitForgotten(Id<Unit> Unit) : Fact;
