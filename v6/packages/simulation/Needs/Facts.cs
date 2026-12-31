using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Needs;

/// <param name="Level">What it carries from now on.</param>
public sealed record SpiritsSet(Id<Unit> Unit, Amount Before, Amount Now, int Level) : Fact;

/// <param name="Cover">So much of it was there for each.</param>
public sealed record NeedShort(Key<Good> Good, Share Cover) : Fact;

/// <summary>They got nothing of it, and feel it.</summary>
public sealed record NeedMissed(Id<Unit> Unit, Key<Need> Need) : Fact;

/// <param name="Weeks">In a row.</param>
public sealed record WentHungry(Id<Unit> Unit, Key<Need> Need, int Weeks) : Fact;

/// <summary>One more such week, and they go.</summary>
public sealed record WarnedOfLeaving(Id<Unit> Unit, Key<Need> Need) : Fact;

public sealed record LeftHungry(Id<Unit> Unit, Key<Need> Need) : Fact;

/// <summary>A good that nobody of theirs ever had.</summary>
/// <param name="Unit">One of those who have it now.</param>
public sealed record FirstServed(GoodFor What, Id<Unit> Unit) : Fact;

public sealed record WagesPaid(Amount Gold) : Fact;
