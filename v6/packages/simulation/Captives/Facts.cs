using Misfits.Core;
using Misfits.Units;

namespace Misfits.Captives;

/// <summary>A week's part of it, or what an event gave or took.</summary>
public sealed record ObedienceMoved(Id<Unit> Captive, Amount By) : Fact;

/// <summary>They obey, and could be sold.</summary>
public sealed record CaptiveTrained(Id<Unit> Captive) : Fact;

/// <summary>A captive is a merc or a thrall now.</summary>
/// <param name="Weeks">Until they have recovered.</param>
public sealed record Converted(Id<Unit> Unit, Standing As, Id<Unit> Teacher, int Weeks) : Fact;

public sealed record Recovered(Id<Unit> Unit) : Fact;

public sealed record SentToPens(Id<Unit> Unit) : Fact;
