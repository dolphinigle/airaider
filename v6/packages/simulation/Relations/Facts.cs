using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <param name="By">The meeting that did it; none: it faded.</param>
public sealed record StatusChanged(Id<Unit> A, Id<Unit> B, Status From, Status To, Meeting? By) : Fact;

public sealed record FellInLove(Id<Unit> A, Id<Unit> B) : Fact;

/// <summary>A former couple is one again.</summary>
public sealed record MadeUp(Id<Unit> A, Id<Unit> B) : Fact;

public sealed record GotEngaged(Id<Unit> A, Id<Unit> B, int WeddingIn) : Fact;

/// <summary>Their wedding falls in the coming week.</summary>
public sealed record WeddingDue(Id<Unit> A, Id<Unit> B) : Fact;

public sealed record GotMarried(Id<Unit> A, Id<Unit> B) : Fact;

public sealed record InTrouble(Id<Unit> A, Id<Unit> B) : Fact;

public sealed record BrokeUp(Id<Unit> Leaver, Id<Unit> Left) : Fact;

public sealed record Divorced(Id<Unit> Leaver, Id<Unit> Left) : Fact;

/// <summary>Somebody new is family.</summary>
/// <param name="Of">A merc who was here.</param>
/// <param name="Tie">What the newcomer is to them.</param>
public sealed record KinFound(Id<Unit> Newcomer, Id<Unit> Of, Key<Tie> Tie) : Fact;

/// <summary>A captive is family of a merc.</summary>
public sealed record KinInChains(Id<Unit> Captive, Id<Unit> Of, Key<Tie> Tie) : Fact;
