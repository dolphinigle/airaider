using Misfits.Core;
using Misfits.Units;

namespace Misfits.Fight;

// What a move or a mod can do beside its hit. Sizes are shares of the hit where they hurt, heal or block, else of what they change.
// What is done to a foe is done to each the move hits. "For" is how long, in cooldowns of who does it.

// To foes
public sealed record KnocksBack(Share Size) : MovePart;
public sealed record Weakens(Share Size) : MovePart { public Share For { get; init; } = Share.All; }
/// <summary>They take more from everybody.</summary>
public sealed record Marks(Share Size) : MovePart;
/// <summary>Paid over the next three seconds.</summary>
public sealed record HurtsOn(Share Size) : MovePart;

// For the fighter
public sealed record Blocks(Share Size) : MovePart;
public sealed record Braces(Share Size) : MovePart;
public sealed record StrikesBack(Share Size) : MovePart;
public sealed record HealsSelf(Share Size) : MovePart;

// For their side
public sealed record HealsMostHurt(Share Size) : MovePart;
public sealed record ShieldsFront(Share Size) : MovePart;
public sealed record HurriesOthers(Share Size) : MovePart;
public sealed record StrengthensOthers(Share Size) : MovePart;
public sealed record StrengthensFront(Share Size) : MovePart { public Share For { get; init; } = Share.All; }

// To the attack itself
public sealed record HitsHarder(Share Size) : MovePart;
/// <summary>Below nothing: faster.</summary>
public sealed record TakesLonger(Share Size) : MovePart;
public sealed record MoreCriticals(Share Size) : MovePart;
/// <summary>By the share of HP the foe has lost.</summary>
public sealed record HarderOnHurt(Share Size) : MovePart;
/// <summary>By the share of HP the fighter has lost.</summary>
public sealed record HarderWhenHurt(Share Size) : MovePart;
/// <summary>From one use to the next, until it is there.</summary>
public sealed record HarderEachUse(Share From, Share Step, Share Until) : MovePart;
/// <summary>The hit is of one of the fighter's own kinds of damage.</summary>
public sealed record ChangesDamage : MovePart;
