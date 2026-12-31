using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Vacation;

/// <summary>How many places there are at each tier.</summary>
public sealed record GivesVacation(Seq<int> ByTier) : Ability;

public sealed record TakesThrallsOnVacation : Ability;

/// <summary>From this tier on, whoever is idle and not on vacation uses less as well.</summary>
public sealed record SparesTheIdle(int FromTier) : Ability;

public sealed record OnVacation(Role<Id<Unit>> Who) : Condition;

/// <param name="Uses">What somebody on vacation uses of all they need.</param>
/// <param name="UsesIdle">What everybody else who is idle uses, where they are spared too.</param>
public sealed record VacationNumbers(Key<VacationNumbers> Key, Share Uses, Share UsesIdle) : IRow<VacationNumbers>;
