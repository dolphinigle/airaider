using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <summary>They and the player's own person get along better from now on.</summary>
public sealed record ChooseLoveInterest(Id<Unit> Unit) : Command;

public sealed record ForgetLoveInterest : Command;

/// <summary>To the Love Interest. The wedding is the next event there is time for.</summary>
public sealed record Propose : Command;

/// <summary>The player's own person and whom they are married to.</summary>
public sealed record TryForAChild(bool Try) : Command;

/// <summary>Whether anybody in this company has children.</summary>
public sealed record SetChildren(bool AreWanted) : Command;

/// <summary>What the player calls their own child, from the birth until it is home.</summary>
public sealed record NameChild(Id<Child> Child, FullName Name) : Command;
