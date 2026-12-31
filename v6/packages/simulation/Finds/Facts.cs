using Misfits.Core;
using Misfits.Units;

namespace Misfits.Finds;

/// <summary>It lies unopened now.</summary>
public sealed record FindCame(Id<Find> Find, FindKind Kind, Star Star, Source From, bool IsRare) : Fact;

/// <summary>The first of all.</summary>
public sealed record FirstFind : Fact;

/// <param name="Finds">With all their cards say, in the order in which they are shown: the fewest stars first.</param>
public sealed record Opened(Seq<Find> Finds) : Fact;

/// <param name="Covered">What else was in it, and lies unopened now.</param>
public sealed record ChestOpened(Id<Find> Chest, Seq<Loot> Ours, Seq<Id<Find>> Covered) : Fact;

/// <summary>Somebody or something as good as this is worth a great moment.</summary>
/// <param name="Star">Their own, not their cover's.</param>
public sealed record RareFound(Find Find, Star Star) : Fact;

public sealed record UnitHired(Id<Unit> Unit, Seq<Id<Unit>> BroughtBy) : Fact;

public sealed record UnitCaptured(Id<Unit> Unit, Seq<Id<Unit>> BroughtBy) : Fact;

/// <summary>They are gone.</summary>
public sealed record UnitTurnedAway(Id<Unit> Unit) : Fact;

public sealed record UnitTiredOfWaiting(Id<Unit> Unit) : Fact;

public sealed record LootGiven(Seq<Loot> Loot, Source From) : Fact;
