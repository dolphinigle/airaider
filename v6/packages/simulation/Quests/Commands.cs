using Misfits.Core;
using Misfits.Finds;
using Misfits.Items;
using Misfits.Units;

namespace Misfits.Quests;

/// <param name="Quest">None: nobody goes this week.</param>
public sealed record PickQuest(Id<Quest>? Quest) : Command;

/// <summary>Whoever stood there changes places with them; is the squad full and they are new, that one stays at home.</summary>
/// <param name="Place">From the front, 1.</param>
public sealed record PutInSquad(Id<Unit> Unit, int Place) : Command;

public sealed record TakeFromSquad(Id<Unit> Unit) : Command;

public sealed record ClearSquad : Command;

/// <summary>The free places go to those who fit this quest best. Whoever is in it stays.</summary>
/// <param name="Squad">All of it, front to back, as Fitting.OfCard found it beside the game: that takes too long for a click.</param>
public sealed record AutoSquad(Seq<Id<Unit>> Squad) : Command;

/// <summary>Somebody of the squad takes this along, in place of what they had.</summary>
/// <param name="From">It is this one's, who gets what the other had.</param>
public sealed record Pack(Id<Unit> Unit, Key<BattleItem> Item, Id<Unit>? From = null) : Command;

public sealed record Unpack(Id<Unit> Unit) : Command;

/// <summary>So hard the quests will be, from next week on.</summary>
public sealed record SetMix(Key<Mix> Mix) : Command;

/// <summary>More of this among what the next quests bring, or no longer.</summary>
public sealed record LookFor(Key<LootRow> Kind, bool IsWanted) : Command;

/// <summary>Less of this.</summary>
/// <param name="Kind">None: nothing is unwanted.</param>
public sealed record DoNotLookFor(Key<LootRow>? Kind) : Command;
