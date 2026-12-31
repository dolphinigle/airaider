using Misfits.Core;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Units;

namespace Misfits.Captives;

/// <summary>Captives are kept here.</summary>
/// <param name="Each">In one room.</param>
public sealed record HoldsCaptives(int Each) : Ability;

/// <summary>What is worked here is their Obedience.</summary>
public sealed record TrainsCaptives : Ability;

/// <summary>How a captive becomes one of us.</summary>
/// <param name="As">What they are then.</param>
/// <param name="With">The skill of the teacher.</param>
/// <param name="Mood">What is on their mind until they have recovered, at its full size.</param>
public sealed record Conversion(Key<Conversion> Key, Standing As, Key<Skill> With, Key<MoodKind> Mood) : IRow<Conversion>;

/// <summary>How long somebody needs who was made a merc or thrall by a teacher this good.</summary>
/// <param name="Work">What a teacher of this level gets done in a week, where they have what they should have by then.</param>
/// <param name="Weeks">For a captive whose best skill has 1 star, 1½, and so on to 5.</param>
public sealed record RecoveryTime(Key<RecoveryTime> Key, int TeacherLevel, [property: FromBalance] Amount Work, Seq<int> Weeks) : IRow<RecoveryTime>;

/// <summary>What one trait changes of it, for who becomes a merc or a thrall.</summary>
public sealed record TraitInRecovery(Key<TraitInRecovery> Key, Key<Trait> Trait, Standing Becomes) : IRow<TraitInRecovery>
{
    public Share Weeks { get; init; } = Share.All;
    /// <summary>How much of their work is lost at first.</summary>
    public Share Work { get; init; } = Share.All;
    /// <summary>How much of their Morale or Terror.</summary>
    public Share Mood { get; init; } = Share.All;
}

/// <param name="Prices">In gold, for a captive whose best skill has 1 star, 1½, and so on to 5.</param>
/// <param name="WorkForGold">So much work they need until they obey, for each gold they are worth.</param>
/// <param name="WorkLost">Of their work, by whoever was just made a merc or a thrall, before their traits.</param>
public sealed record CaptiveNumbers(Key<CaptiveNumbers> Key, [property: FromBalance] Seq<Amount> Prices, Share WorkForGold, Share WorkLost) : IRow<CaptiveNumbers>;
