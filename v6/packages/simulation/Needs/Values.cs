using Misfits.Core;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Needs;

/// <summary>A good as mercs get it, or as thralls do: the two are told apart even where the good is the same.</summary>
public readonly record struct GoodFor(Standing Whose, Key<Good> Good) : IComparable<GoodFor>
{
    public int CompareTo(GoodFor other) => (Whose, Good).CompareTo((other.Whose, other.Good));
}

/// <summary>What somebody gets of one thing that meets a need.</summary>
public readonly record struct Meal(Id<Unit> Unit, Key<Need> Need, Key<Good> Good);

/// <summary>Everybody who has this need, whatever meets it.</summary>
public sealed record ForNeed(Key<Need> Need) : Whom;

/// <summary>Everybody who gets this good, for whatever need.</summary>
public sealed record ForGood(Key<Good> Good) : Whom;
