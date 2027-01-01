using Misfits.Core;
using Misfits.Units;

namespace Misfits.Epithets;

/// <summary>Whichever they earn later, this one is shown.</summary>
public sealed record ShowEpithet(Id<Unit> Unit, Key<Epithet> Epithet) : Command;

/// <summary>Always the last they earned.</summary>
public sealed record ShowNewestEpithet(Id<Unit> Unit) : Command;
