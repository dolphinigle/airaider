using Misfits.Core;
using Misfits.Units;

namespace Misfits.Relations;

/// <param name="By">The meeting that did it; none: it faded.</param>
public sealed record StatusChanged(Id<Unit> A, Id<Unit> B, Status From, Status To, Meeting? By) : Fact;

public sealed record FellInLove(Id<Unit> A, Id<Unit> B) : Fact;

/// <summary>A former couple is one again.</summary>
public sealed record MadeUp(Id<Unit> A, Id<Unit> B) : Fact;

public sealed record GotEngaged(Id<Unit> A, Id<Unit> B, int WeddingIn) : Fact;

/// <summary>Their wedding falls in the coming week.</summary>
public sealed record WeddingDue(Id<Unit> A, Id<Unit> B) : Fact;

public sealed record GotMarried(Id<Unit> A, Id<Unit> B) : Fact;

public sealed record InTrouble(Id<Unit> A, Id<Unit> B) : Fact;

public sealed record BrokeUp(Id<Unit> Leaver, Id<Unit> Left) : Fact;

public sealed record Divorced(Id<Unit> Leaver, Id<Unit> Left) : Fact;

/// <summary>Somebody new is family.</summary>
/// <param name="Of">A merc who was here.</param>
/// <param name="Tie">What the newcomer is to them.</param>
public sealed record KinFound(Id<Unit> Newcomer, Id<Unit> Of, Key<Tie> Tie) : Fact;

/// <summary>A captive is family of a merc.</summary>
public sealed record KinInChains(Id<Unit> Captive, Id<Unit> Of, Key<Tie> Tie) : Fact;

/// <summary>Somebody left, retired or came back who was close to one who is here.</summary>
/// <param name="As">What they were to the one who is here, in that week.</param>
public sealed record CloseTo(Id<Unit> Unit, Id<Unit> To, Closeness As) : Fact;

/// <summary>A pregnancy or, of two of one gender, a ritual waits to be shown.</summary>
public sealed record ExpectingDue(Id<Child> Child, PairOf Parents) : Fact;

/// <summary>The birth falls in the coming week. Who the child is stands in its row.</summary>
public sealed record BirthDue(Id<Child> Child, PairOf Parents) : Fact;

/// <summary>It is a year old in the coming week, and will be sent away to grow up.</summary>
public sealed record BirthdayDue(Id<Child> Child, PairOf Parents) : Fact;

/// <summary>It comes home in the coming week.</summary>
public sealed record ReturnDue(Id<Child> Child, PairOf Parents) : Fact;

public sealed record ChildBorn(Id<Child> Child, PairOf Parents) : Fact;

/// <summary>It was born, and will never come home.</summary>
public sealed record ChildLost(Id<Child> Child, Id<Person> Person) : Fact;
