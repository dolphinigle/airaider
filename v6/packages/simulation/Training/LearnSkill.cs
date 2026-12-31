using Misfits.Core;
using Misfits.Units;

namespace Misfits.Training;

/// <summary>To bring a skill of the pupil's to a level, by somebody who is better at it.</summary>
/// <param name="Target">The level.</param>
/// <param name="From">The one they had when it began.</param>
public sealed record LearnSkill(Key<Skill> Skill, int Target, int From) : Aim
{
    public override Standing PlaceFor(Reading reading, Id<Unit> pupil) => reading.Unit(pupil).Standing;

    public override Key<Skill> TaughtWith(Reading reading) => Skill;

    public override Refusal? WhyNot(Reading reading, Id<Unit> pupil, Id<Unit> teacher)
    {
        if (reading.WhyCantLearn(pupil, Skill) is { } no) return no;
        int level = reading.OwnLevel(pupil, Skill), best = reading.OwnLevel(teacher, Skill);
        if (best <= level) return Refusal.Because("training/not-better", ("who", new Somebody(teacher)));
        return Target <= level ? Refusal.Because("training/knows-that", ("who", new Somebody(pupil))) : Target > best ? Refusal.Because("training/too-high", ("who", new Somebody(teacher)), ("level", Amount.Of(best))) : null;
    }

    public override Waits WhyWaits(Reading reading, Id<Unit> pupil, Id<Unit> teacher)
    {
        int level = reading.OwnLevel(pupil, Skill);
        return reading.OwnLevel(teacher, Skill) <= level ? Waits.TeacherNotBetter : level >= reading.CarriedInLessons(pupil) ? Waits.AtCarried : Waits.No;
    }

    /// <summary>What it can come to: nobody teaches more than they know.</summary>
    internal int Goal(Reading reading, Id<Unit> teacher) => Math.Min(Target, reading.OwnLevel(teacher, Skill));
}
