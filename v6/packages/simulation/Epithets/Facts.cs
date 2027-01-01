using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

/// <param name="IsFirst">Nobody had it before in this game.</param>
public sealed record EpithetEarned(Id<Unit> Unit, Key<Epithet> Epithet, bool IsFirst) : Fact;
