using Misfits.Core;
using Misfits.Units;

namespace Misfits.Captives;

/// <summary>How long somebody needs who was made a merc or thrall by a teacher this good.</summary>
/// <param name="Weeks">For a captive whose best skill has 1 star, 1½, and so on to 5.</param>
public sealed record RecoveryTime(Key<RecoveryTime> Key, int TeacherLevel, Seq<int> Weeks) : IRow<RecoveryTime>;

/// <summary>What one trait changes of it, for who becomes a merc or a thrall.</summary>
public sealed record TraitInRecovery(Key<TraitInRecovery> Key, Key<Trait> Trait, Standing Becomes) : IRow<TraitInRecovery>
{
    public Share Weeks { get; init; } = Share.All;
    /// <summary>How much of their work is lost at first.</summary>
    public Share Work { get; init; } = Share.All;
    /// <summary>How much of their Morale or Terror.</summary>
    public Share Mood { get; init; } = Share.All;
}
