using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relics;

/// <summary>It was opened, so now everybody knows of it.</summary>
public sealed record RelicGained(Id<Relic> Relic) : Fact;

/// <param name="From">Who had it before, if anybody.</param>
public sealed record RelicGiven(Id<Relic> Relic, Id<Unit>? From, Id<Unit> To) : Fact;

public sealed record RelicTakenOff(Id<Relic> Relic, Id<Unit> From) : Fact;

/// <summary>It is gone. What it was stands here, since nobody can look it up any more.</summary>
public sealed record RelicSold(Relic Relic, Amount Gold) : Fact;

public sealed record RelicChanged(Relic Before, Relic After) : Fact;

public sealed record RelicsCombined(Relic One, Relic Other, Id<Relic> New) : Fact;
