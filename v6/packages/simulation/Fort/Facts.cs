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
