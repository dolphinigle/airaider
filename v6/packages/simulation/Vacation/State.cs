using Misfits.Core;
using Misfits.Units;

namespace Misfits.Vacation;

/// <param name="Week">The first they had nothing to do in.</param>
internal sealed record Idle(int Week);

/// <summary>Whoever has a place keeps it until they get something to do or somebody else is given it.</summary>
/// <param name="Place">From 1.</param>
/// <param name="Since">The first week of it.</param>
internal sealed record Stay(int Place, int Since);

/// <param name="Week">The last whose guests were counted. Until it is over they stay the same: needs, wages and learning go by them.</param>
internal sealed record Counted(int? Week);

internal static class VacationState
{
    public static readonly TablePen<Id<Unit>, Idle> Idle = new("idle", 1);
    public static readonly TablePen<Id<Unit>, Stay> Stays = new("vacations", 1);
    public static readonly Pen<Counted> Counted = new("vacations-counted", 1, new(Week: null));
}
