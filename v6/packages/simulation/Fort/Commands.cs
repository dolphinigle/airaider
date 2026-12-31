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

/// <summary>Also buys an undone toggle back.</summary>
public sealed record BuyUpgrade(Key<UpgradeKind> Upgrade) : Command;

/// <summary>Frees the Prestige of a toggle.</summary>
public sealed record Undo(Key<UpgradeKind> Toggle) : Command;

public sealed record Switch(Key<UpgradeKind> Toggle, bool IsOn) : Command;

public sealed record SetStep(Key<UpgradeKind> Toggle, int Step) : Command;

public sealed record RaiseGoldLevel(Key<BuildingKind> Building) : Command;

/// <summary>One after the other, as far as the gold goes.</summary>
public sealed record BuyTiles(Seq<TilesFor> These) : Command;

public sealed record TilesFor(Key<BuildingKind> Building, int HowMany);

/// <summary>The next step of choosing by itself what it makes.</summary>
public sealed record BuyAuto(Key<BuildingKind> Building) : Command;

/// <summary>What stood there goes back to the chest. One of a kind leaves the place where it stood.</summary>
public sealed record PutUp(Key<Decoration> Decoration, DecorationSpot Where) : Command;

public sealed record TakeDown(DecorationSpot Where) : Command;

public sealed record Flip(DecorationSpot Where) : Command;
