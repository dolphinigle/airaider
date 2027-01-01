using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;

namespace Misfits.Training;

/// <summary>Lessons are given here.</summary>
/// <param name="Whom">What the pupils are, or what they are to become.</param>
/// <param name="Places">How many lessons at once.</param>
public sealed record Teaches(Standing Whom, int Places) : Ability
{
    public override bool HasWorkForAnybody => true;
}

/// <param name="XpForWork">What a pupil gets for each work of the teacher.</param>
/// <param name="WeeksAhead">So far the weeks that are left are counted.</param>
/// <param name="NotForThralls">Skills no thrall is taught.</param>
/// <param name="MainCounts">When the game looks for the best lesson, a level of the main skill counts so many times.</param>
/// <param name="FightingCounts">And one of another skill for fighting.</param>
public sealed record TrainingNumbers(Key<TrainingNumbers> Key, Amount XpForWork, int WeeksAhead, Seq<Key<Skill>> NotForThralls, int MainCounts, int FightingCounts) : IRow<TrainingNumbers>;
