using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Vacation;

/// <summary>How many places there are at each tier. The first may have none (D-1103 point 4699).</summary>
public sealed record GivesVacation(Seq<int> ByTier) : Ability;

public sealed record TakesThrallsOnVacation : Ability;

public sealed record OnVacation(Role<Id<Unit>> Who) : Condition;

/// <param name="Uses">What somebody on vacation uses of all they need.</param>
public sealed record VacationNumbers(Key<VacationNumbers> Key, Share Uses) : IRow<VacationNumbers>;
