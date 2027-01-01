using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Units;

namespace Misfits.Work;

public sealed record JobGiven(Id<Unit> Unit, Seat Seat) : Fact;

public sealed record JobLeft(Id<Unit> Unit, Seat Seat) : Fact;

public sealed record DutyBegan(Id<Unit> Unit, DutyKind Kind) : Fact;

public sealed record DutyEnded(Id<Unit> Unit, DutyKind Kind) : Fact;

/// <param name="Recipe">None: the tile was emptied.</param>
public sealed record TilePainted(Key<BuildingKind> Building, int Tile, Key<Recipe>? Recipe) : Fact;

/// <summary>All a building made of one thing in a week.</summary>
public sealed record Made(Key<BuildingKind> Building, Holding What, Amount Amount) : Fact;

public sealed record GoodFirstMade(Key<Good> Good, int Week) : Fact;

/// <param name="Output">Their part of what the building put out.</param>
public sealed record Worked(Id<Unit> Unit, Key<BuildingKind> Building, Amount Output) : Fact;

/// <summary>It didn't run, as there was too little of its good.</summary>
public sealed record ToggleStarved(Key<BuildingKind> Building, Key<UpgradeKind> Toggle, Key<Good> Good) : Fact;

/// <summary>Something was not made because these were gone.</summary>
public sealed record TileStarved(Key<BuildingKind> Building, Holding What, Seq<Key<Good>> Missing) : Fact;

public sealed record Treated(Id<Unit> Unit, Injury Wound, Amount Fee) : Fact;

public sealed record TreatmentUnpaid(Id<Unit> Unit, Amount Short) : Fact;
