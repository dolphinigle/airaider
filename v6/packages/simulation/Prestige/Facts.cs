using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Prestige;

/// <summary>What one building gives.</summary>
public sealed record PrestigeFrom(Key<BuildingKind> Building, Amount Amount);

/// <param name="From">They add up to what is held, before it is rounded down.</param>
public sealed record PrestigeCounted(Amount Held, Amount Before, Amount InUse, Seq<PrestigeFrom> From) : Fact;

/// <summary>For the first time.</summary>
/// <param name="IsWaiting">What it gives comes later, with the event of its tier.</param>
public sealed record RungReached(Key<Rung> Rung, bool IsWaiting) : Fact;

/// <summary>For the first time.</summary>
public sealed record TierReached(Key<Tier> Tier) : Fact;

public sealed record TierLost(Key<Tier> Was, Key<Tier> Now) : Fact;

public sealed record TierRegained(Key<Tier> Was, Key<Tier> Now) : Fact;

/// <summary>More is in use than there is, or the ladder carries fewer people than it did.</summary>
/// <param name="By">So much is in use and not there.</param>
/// <param name="Covered">Of everybody's Morale and Terror so much is left.</param>
/// <param name="OnGrace">It costs nothing this week.</param>
/// <param name="GraceLeft">Weeks.</param>
public sealed record PrestigeShort(Amount By, Share Covered, bool OnGrace, int GraceLeft) : Fact;

public sealed record ManpowerLimitMoved(Amount From, Amount To) : Fact;

/// <summary>Something new in one of the collections.</summary>
/// <param name="What">A key, or several: "bandits/rogue".</param>
public sealed record CollectionGrew(Measure Collection, string What) : Fact;
