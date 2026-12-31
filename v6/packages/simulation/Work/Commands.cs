using Misfits.Core;
using Misfits.Units;

namespace Misfits.Work;

/// <summary>Whatever they did before, they do this from now on.</summary>
public sealed record GiveJob(Id<Unit> Unit, Seat Seat) : Command
{
    /// <summary>Whoever has the seat now. They take the other's old one, if they can.</summary>
    public Id<Unit>? InPlaceOf { get; init; }
}

public sealed record TakeOffJob(Id<Unit> Unit) : Command;
