using Misfits.Core;
using Misfits.Units;

namespace Misfits.Work;

public sealed record JobGiven(Id<Unit> Unit, Seat Seat) : Fact;

public sealed record JobLeft(Id<Unit> Unit, Seat Seat) : Fact;

public sealed record DutyBegan(Id<Unit> Unit, DutyKind Kind) : Fact;

public sealed record DutyEnded(Id<Unit> Unit, DutyKind Kind) : Fact;
