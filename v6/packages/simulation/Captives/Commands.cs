using Misfits.Core;
using Misfits.Training;
using Misfits.Units;

namespace Misfits.Captives;

public sealed record SetMark(Id<Unit> Captive, Mark Mark) : Command;

/// <summary>Before all others; once more, and they have their old place in the row again.</summary>
public sealed record TrainFirst(Id<Unit> Captive) : Command;

/// <summary>A lesson of one week makes them a merc or a thrall. After it they need time to recover.</summary>
public sealed record Convert(Id<Unit> Captive, Standing As, Id<Unit> Teacher) : Command
{
    /// <summary>This lesson stops for it. Whoever was to become the same gives up the bed held for them.</summary>
    public Id<Lesson>? InsteadOf { get; init; }
}

/// <summary>A thrall is a captive again when the week ends. Until then they work on, and can stay (D-1103 point 4788).</summary>
public sealed record SendToPens(Id<Unit> Thrall) : Command;
