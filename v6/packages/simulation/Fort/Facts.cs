using Misfits.Core;

namespace Misfits.Fort;

public sealed record PlaceOpened(Spot Where) : Fact;

public sealed record PlaceClosed(Spot Where) : Fact;

public sealed record BuildingBuilt(Key<BuildingKind> Building, Spot Where) : Fact;

/// <summary>One more room of a building that stands.</summary>
public sealed record RoomAdded(Key<BuildingKind> Building, Spot Where) : Fact;

public sealed record RoomDemolished(Key<BuildingKind> Building, Spot Where) : Fact;

/// <summary>Whatever stood there stands at the old place now.</summary>
public sealed record BuildingMoved(Key<BuildingKind> Building, Spot From, Spot To) : Fact;

public sealed record TierRaised(Key<BuildingKind> Building, int Tier) : Fact;

/// <param name="Copy">Which of its copies it is, from 1. A toggle bought back is the first again.</param>
public sealed record UpgradeBought(Key<UpgradeKind> Upgrade, int Copy) : Fact;

/// <summary>The player switched it. Buying it is a fact of its own.</summary>
public sealed record ToggleSwitched(Key<UpgradeKind> Toggle, bool IsOn) : Fact;

public sealed record ToggleUndone(Key<UpgradeKind> Toggle) : Fact;

public sealed record GoldLevelRaised(Key<BuildingKind> Building, int Level) : Fact;

public sealed record TilesBought(Key<BuildingKind> Building, int HowMany) : Fact;

public sealed record AutoBought(Key<BuildingKind> Building, int Level) : Fact;

public sealed record DecorationWon(Key<Decoration> Decoration) : Fact;

public sealed record DecorationPutUp(Key<Decoration> Decoration, DecorationSpot Where) : Fact;
