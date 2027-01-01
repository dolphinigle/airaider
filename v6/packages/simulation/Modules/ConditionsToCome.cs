using Misfits.Core;
using Misfits.Units;

namespace Misfits.Modules;

// What the goals ask of systems still to be built. Nothing of it is ever so; each moves into its own module when that is written (NotBuiltYet).

// Prestige
/// <param name="Tier">Its key: "obscure".</param>
internal sealed record TierAtLeast(string Tier) : Condition;
/// <summary>The bonus of a Prestige building for what it counts.</summary>
internal sealed record OwnBonusAtLeast(Share Share) : Condition;

// Events
internal sealed record UnitCaughtAgain(Id<Unit> Unit) : Fact;

// Records
internal sealed record FoodLastsTheWinter : Condition;
internal sealed record NobodyHungryAllWinter : Condition;
