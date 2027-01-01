using Misfits.Core;
using Misfits.Fight;
using Misfits.Units;

namespace Misfits.Events;

// Told once the rules of the week's news are written (6.6).

/// <summary>Raiders attack at the end of this week.</summary>
public sealed record RaidWarned(Key<EnemyKind> By) : Fact;

/// <summary>Who ran away is back behind our walls.</summary>
public sealed record UnitCaughtAgain(Id<Unit> Unit) : Fact;
