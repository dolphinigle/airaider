using Misfits.Core;

namespace Misfits.Fort;

public sealed record OpenPlace(Spot Where) : Command;

/// <summary>Only an empty one, and only when nothing hangs on it.</summary>
public sealed record ClosePlace(Spot Where) : Command;

/// <summary>Looks only: where on its floor the stair stands.</summary>
/// <param name="From">The lower of its two floors.</param>
/// <param name="Along">Its middle, in places from the left end of the fort.</param>
public sealed record MoveStair(int From, Amount Along) : Command;

public sealed record Build(Key<BuildingKind> Building, Spot Where) : Command;

/// <summary>One more room of a building that can have many.</summary>
public sealed record AddRoom(Key<BuildingKind> Building, Spot Where) : Command;

public sealed record Demolish(Spot Room) : Command;

/// <summary>Onto another building, the two change places.</summary>
public sealed record MoveBuilding(Spot From, Spot To) : Command;

public sealed record RaiseTier(Key<BuildingKind> Building) : Command;
