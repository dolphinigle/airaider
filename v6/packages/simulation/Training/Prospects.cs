using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Training;

/// <summary>How a lesson stands.</summary>
/// <param name="UpTo">The level it can bring the pupil to as things are.</param>
/// <param name="Weeks">Until then. Nothing: it never gets there, or not in the time the game looks ahead.</param>
public sealed record Prospect(Waits Waits, int UpTo, Amount XpAWeek, int? Weeks);

/// <summary>Somebody who could teach a skill.</summary>
/// <param name="LeavesJob">The job that nobody does meanwhile.</param>
public sealed record PossibleTeacher(Id<Unit> Teacher, int Level, Prospect Prospect, Seat? LeavesJob);

/// <summary>What somebody could learn in a skill, with the best teacher there is; or why nothing. It is offered only as far as their stars carry it easily: the last levels can take years.</summary>
/// <param name="Most">How far it could go at all.</param>
/// <param name="IsSlow">It goes on past what their stars carry easily.</param>
/// <param name="Counts">How much a level of it does: most in their main skill, then in one for fighting.</param>
public sealed record Chance(Key<Skill> Skill, int Level, int Most, PossibleTeacher? Best, Refusal? WhyNot, bool IsSlow, int Counts)
{
    /// <summary>How many levels it would bring.</summary>
    public int Levels => Best is null ? 0 : Best.Prospect.UpTo - Level;

    public int Gain => Levels * Counts;
}

/// <summary>What lessons would bring, before anybody begins one. All of it as the week itself reckons.</summary>
public static class Prospects
{
    private static readonly Derived<Id<Unit>, Seq<Chance>> Chances = new("what somebody could learn", (reading, unit) => reading.Unit(unit).Standing == Standing.Captive ? []
        : reading.SkillsOf(unit).Select(own => ChanceIn(reading, unit, own.Key, own.Value)).ToSeq());

    private static readonly Derived<Key<Skill>, Seq<(Id<Unit> Unit, int Level)>> Free = new("free teachers by skill", (reading, skill) => (
        from unit in reading.Here()
        where reading.Unit(unit).Standing != Standing.Captive && !reading.IsLaidUp(unit) && reading.LessonOf(unit) is null
        let level = reading.OwnLevel(unit, skill)
        where level > 0
        select (unit, level)).ToSeq());

    private static readonly Derived<(Id<Unit> Teacher, Key<BuildingKind> Building, Key<Skill> Skill), Amount> Works = new("what a teacher puts out", (reading, asked) => WorkedOut(reading, asked.Teacher, asked.Building, asked.Skill));

    /// <summary>What a teacher puts out in a week, with the building's toggles as they could run now for all who teach there.</summary>
    public static Amount TeacherWork(this Reading reading, Id<Unit> teacher, Key<BuildingKind> building, Key<Skill> skill) => reading.Get(Works, (teacher, building, skill));

    private static Amount WorkedOut(Reading reading, Id<Unit> teacher, Key<BuildingKind> building, Key<Skill> skill)
    {
        Amount own = reading.WorkIn(teacher, building, skill).Total;
        Amount others = reading.AllLessons().Where(lesson => lesson.Building == building && lesson.Teacher != teacher && reading.RunsThisWeek(lesson))
            .Aggregate(Amount.Zero, (sum, lesson) => sum + reading.WorkIn(lesson.Teacher, building, lesson.Aim.TaughtWith(reading)).Total);
        return reading.OutputOf(own, own + others, building);
    }

    /// <summary>Only of a lesson in a skill; how others stand, their module says.</summary>
    public static Prospect? ProspectOf(this Reading reading, Lesson lesson) => lesson.Aim is LearnSkill aim ? Of(reading, lesson, aim) : null;

    /// <summary>Everybody who could, the best first: who brings them furthest, then quickest, then who has no job, then who is least good at it.</summary>
    /// <param name="goal">So far and no further. None: as far as they can.</param>
    public static Seq<PossibleTeacher> CouldTeach(this Reading reading, Id<Unit> pupil, Key<Skill> skill, int? goal = null) => InOrder(reading, pupil, skill, Better(reading, pupil, skill), goal);

    public static PossibleTeacher? BestTeacher(this Reading reading, Id<Unit> pupil, Key<Skill> skill, int? goal = null) => BestOf(reading, pupil, skill, Better(reading, pupil, skill), goal);

    private static PossibleTeacher? BestOf(Reading reading, Id<Unit> pupil, Key<Skill> skill, Seq<(Id<Unit> Unit, int Level)> better, int? goal)
    {
        if (better.Count == 0) return null;
        // Weeks are counted only for those who bring them furthest: with many people that is most of the work.
        int furthest = Math.Min(Math.Min(better.Max(one => one.Level), goal ?? int.MaxValue), reading.CarriedInLessons(pupil));
        return InOrder(reading, pupil, skill, better.Where(one => one.Level >= furthest), goal) is [var best, ..] ? best : null;
    }

    /// <summary>One for each skill they have. A captive has none.</summary>
    public static Seq<Chance> CouldLearn(this Reading reading, Id<Unit> unit) => reading.Get(Chances, unit);

    /// <summary>The one that brings most; the main skill counts most, then those for fighting. As much: the quicker one.</summary>
    public static Chance? BestLesson(this Reading reading, Id<Unit> unit) => reading.CouldLearn(unit).Where(chance => chance.Levels > 0)
        .OrderByDescending(chance => chance.Gain).ThenBy(chance => chance.Best!.Prospect.Weeks ?? int.MaxValue).FirstOrDefault();

    /// <summary>Everybody who could be a pupil now, first whom a lesson brings most.</summary>
    public static Seq<Id<Unit>> MostToGain(this Reading reading) => (
        from unit in reading.Here()
        where reading.LessonOf(unit) is null && !reading.IsLaidUp(unit)
        let best = reading.BestLesson(unit)
        where best is not null
        orderby best.Gain descending, unit
        select unit).ToSeq();

    /// <summary>Why this skill can't be taught to them, whoever teaches.</summary>
    internal static Refusal? WhyCantLearn(this Reading reading, Id<Unit> pupil, Key<Skill> skill)
    {
        if (reading.Unit(pupil).Standing == Standing.Captive) return Refusal.Because("training/captives-learn-nothing");
        if (!reading.SkillsOf(pupil).ContainsKey(skill)) return Refusal.Because("training/lacks-skill", ("who", new Somebody(pupil)), ("skill", reading.NameOf(skill)));
        return reading.Unit(pupil).Standing == Standing.Thrall && reading.The<TrainingNumbers>().NotForThralls.Contains(skill) ? Refusal.Because("training/not-for-thralls", ("skill", reading.NameOf(skill))) : null;
    }

    /// <summary>As learned: without relic, attributes, Morale. A skill they don't have is at nought.</summary>
    internal static int OwnLevel(this Reading reading, Id<Unit> unit, Key<Skill> skill) => reading.SkillsOf(unit).GetValueOrDefault(skill)?.Level ?? 0;

    /// <summary>What Morale or Terror carries this week or after it, whichever is more: so who rises this week learns at once.</summary>
    public static int CarriedInLessons(this Reading reading, Id<Unit> unit) => Math.Max(reading.CarriedLevel(unit), reading.CarriedNextWeek(unit));

    internal static Amount XpFor(this Reading reading, Id<Unit> pupil, Amount work) =>
        reading.Raise(TrainingModule.LessonXp, pupil, new Amount(Rounding.Divide((Int128)work.Hundredths * reading.The<TrainingNumbers>().XpForWork.Hundredths, Amount.Of(1).Hundredths))).Total;

    private static Seq<(Id<Unit> Unit, int Level)> Better(Reading reading, Id<Unit> pupil, Key<Skill> skill)
    {
        if (reading.WhyCantLearn(pupil, skill) is not null) return [];
        int level = reading.OwnLevel(pupil, skill);
        // Whoever teaches them already is free for them, if for nobody else.
        IEnumerable<(Id<Unit> Unit, int Level)> theirs = reading.LessonOf(pupil) is { } lesson && lesson.Pupil == pupil ? [(lesson.Teacher, reading.OwnLevel(lesson.Teacher, skill))] : [];
        return reading.Get(Free, skill).Concat(theirs).Where(one => one.Unit != pupil && one.Level > level).ToSeq();
    }

    private static Seq<PossibleTeacher> InOrder(Reading reading, Id<Unit> pupil, Key<Skill> skill, IEnumerable<(Id<Unit> Unit, int Level)> teachers, int? goal = null)
    {
        LearnSkill any = new(skill, 0, reading.OwnLevel(pupil, skill));
        return reading.PlaceOf(pupil, any) is not { } place ? [] : (
            from teacher in teachers
            let aim = any with { Target = Math.Min(goal ?? teacher.Level, teacher.Level) }
            let lesson = new Lesson(default, place.Building.Kind, pupil, teacher.Unit, aim, Begun: 0)
            let choice = new PossibleTeacher(teacher.Unit, teacher.Level, Of(reading, lesson, aim), reading.SeatOf(teacher.Unit))
            orderby choice.Prospect.UpTo descending, choice.Prospect.Weeks ?? int.MaxValue, choice.LeavesJob is not null, choice.Level, choice.Teacher
            select choice).ToSeq();
    }

    private static Prospect Of(Reading reading, Lesson lesson, LearnSkill aim)
    {
        OwnSkill skill = reading.SkillsOf(lesson.Pupil)[aim.Skill];
        int carried = reading.CarriedInLessons(lesson.Pupil), upTo = Math.Max(skill.Level, Math.Min(aim.Goal(reading, lesson.Teacher), carried));
        Amount xp = reading.XpFor(lesson.Pupil, reading.TeacherWork(lesson.Teacher, lesson.Building, aim.Skill));
        return new(reading.WhyWaits(lesson), upTo, xp, upTo > skill.Level ? reading.WeeksUntil(skill, upTo, xp, carried, reading.The<TrainingNumbers>().WeeksAhead) : null);
    }

    private static Chance ChanceIn(Reading reading, Id<Unit> unit, Key<Skill> skill, OwnSkill own)
    {
        Refusal? no = reading.WhyCantLearn(unit, skill) ?? (own.Level >= reading.CarriedInLessons(unit) ? Refusal.Because("training/at-carried", ("who", new Somebody(unit))) : null);
        Seq<(Id<Unit> Unit, int Level)> better = no is null ? Better(reading, unit, skill) : [];
        PossibleTeacher? best = BestOf(reading, unit, skill, better, reading.IsMastered(own) ? own.Level + 1 : reading.CapOf(own.Star));
        int most = best is null ? own.Level : Math.Min(better.Max(one => one.Level), reading.CarriedInLessons(unit));
        return new(skill, own.Level, most, best, no ?? (best is null ? Refusal.Because("training/nobody-better") : null), IsSlow: reading.IsMastered(own), Counts());

        int Counts()
        {
            TrainingNumbers numbers = reading.The<TrainingNumbers>();
            return skill == reading.Unit(unit).MainSkill ? numbers.MainCounts : reading.Def(skill).Group == SkillGroup.Combat ? numbers.FightingCounts : 1;
        }
    }
}
