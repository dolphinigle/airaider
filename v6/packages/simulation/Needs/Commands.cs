using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>Whether this one is given it. A merc keeps the last good of a basic need.</summary>
public sealed record Tick(Id<Unit> Unit, Key<Good> Good, bool IsOn) : Command;

public sealed record SetServing(GoodFor What, ServedTo To) : Command;

/// <summary>Whether those who join from now on get a good that some have and some don't.</summary>
public sealed record SetNewcomers(GoodFor What, bool GetIt) : Command;
