using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Training;

/// <summary>As pupil or as teacher.</summary>
public sealed record IsInLesson(Role<Id<Unit>> Who) : Condition;

/// <summary>Which lessons there are, who may have one, and what becomes of them in the week.</summary>
public static class Lessons
{
    private static readonly Index<Id<Unit>, (Id<Unit> Unit, Lesson Lesson)> ByUnit = new("lessons by unit",
        reading => reading.AllLessons().SelectMany(lesson => new[] { (lesson.Pupil, lesson), (lesson.Teacher, lesson) }), row => row.Unit);

    private static readonly Derived<Standing, Able<Teaches>?> Places = new("where lessons are given", (reading, whom) => reading.Able<Teaches>().FirstOrDefault(place => place.Ability.Whom == whom));

    /// <summary>The oldest first.</summary>
    public static Seq<Lesson> AllLessons(this Reading reading) => reading.Of(TrainingState.Lessons.Table).Values.ToSeq();

    /// <summary>The one they are in, as pupil or as teacher.</summary>
    public static Lesson? LessonOf(this Reading reading, Id<Unit> unit) => reading.At(ByUnit, unit) is [var row, ..] ? row.Lesson : null;

    /// <summary>Why it doesn't go on this week, if it doesn't.</summary>
    public static Waits WhyWaits(this Reading reading, Lesson lesson)
    {
        if (IsElsewhere(lesson.Pupil)) return Waits.PupilAway;
        if (IsElsewhere(lesson.Teacher)) return Waits.TeacherAway;
        if (reading.IsPatient(lesson.Pupil)) return Waits.PupilInBed;
        return reading.IsPatient(lesson.Teacher) ? Waits.TeacherInBed : lesson.Aim.WhyWaits(reading, lesson.Pupil, lesson.Teacher);

        bool IsElsewhere(Id<Unit> unit) => reading.WhyAway(unit) is { } why && why != DutyKind.InLesson;
    }

    public static bool RunsThisWeek(this Reading reading, Lesson lesson) => reading.WhyWaits(lesson) == Waits.No;

    /// <summary>Why these two can't have this lesson now.</summary>
    /// <param name="insteadOf">A lesson that would stop for it, or be changed into it.</param>
    public static Refusal? WhyNoLesson(this Reading reading, Id<Unit> pupil, Id<Unit> teacher, Aim aim, Id<Lesson>? insteadOf = null) =>
        insteadOf is { } other && reading.Lesson(other) is null ? NoSuchLesson : reading.WhyNotThem(pupil, teacher, aim, insteadOf) ?? reading.WhyNoRoom(pupil, aim, insteadOf);

    /// <summary>Why it can't be these two, were there all the room in the world.</summary>
    public static Refusal? WhyNotThem(this Reading reading, Id<Unit> pupil, Id<Unit> teacher, Aim aim, Id<Lesson>? insteadOf = null)
    {
        foreach (Id<Unit> one in new[] { pupil, teacher })
            if (reading.WhyNotHere(one) is { } gone) return gone;
        if (pupil == teacher) return Refusal.Because("training/teaches-themselves");
        foreach (Id<Unit> one in new[] { pupil, teacher })
        {
            if (reading.LessonOf(one) is { } other && other.Id != insteadOf) return Refusal.Because("training/in-a-lesson", ("who", new Somebody(one)));
            if (reading.IsLaidUp(one)) return Refusal.Because("training/laid-up", ("who", new Somebody(one)));
        }
        return reading.Unit(teacher).Standing == Standing.Captive ? Refusal.Because("training/captives-dont-teach") : aim.WhyNot(reading, pupil, teacher);
    }

    /// <summary>Why there is no room for such a lesson, whoever teaches.</summary>
    public static Refusal? WhyNoRoom(this Reading reading, Id<Unit> pupil, Aim aim, Id<Lesson>? insteadOf = null)
    {
        if (reading.PlaceOf(pupil, aim) is not { } place) return Refusal.Because("fort/not-built");
        if (aim.WhyNoRoom(reading, insteadOf is { } stops ? reading.Lesson(stops) : null) is { } no) return no;
        Lesson[] others = [.. reading.AllLessons().Where(lesson => lesson.Id != insteadOf && lesson.Building == place.Building.Kind)];
        if (aim.IsOneAtATime && others.Any(lesson => lesson.Aim.GetType() == aim.GetType())) return Refusal.Because("training/one-at-a-time");
        return others.Length >= place.Ability.Places ? Refusal.Because("training/no-place") : null;
    }

    /// <summary>Each running lesson that would make room for such a one by stopping. None when there is room, or when stopping one isn't enough.</summary>
    public static Seq<Lesson> CouldStopFor(this Reading reading, Id<Unit> pupil, Aim aim) => reading.WhyNoRoom(pupil, aim) is null ? []
        : reading.AllLessons().Where(lesson => reading.WhyNoRoom(pupil, aim, lesson.Id) is null).ToSeq();

    /// <summary>Whoever begins it has asked before whether it can be.</summary>
    /// <param name="insteadOf">It stops for this one.</param>
    public static Id<Lesson> BeginLesson(this Change change, Id<Unit> pupil, Id<Unit> teacher, Aim aim, Id<Lesson>? insteadOf = null)
    {
        if (insteadOf is { } other) change.Stop(change.Now.Lesson(other)!);
        Id<Lesson> id = change.NewId<Lesson>();
        Lesson lesson = new(id, change.Now.PlaceOf(pupil, aim)!.Building.Kind, pupil, teacher, aim, change.Now.Week());
        change.Put(TrainingState.Lessons, id, lesson);
        change.Tell(new LessonBegan(lesson));
        return id;
    }

    /// <summary>It is over, for whatever it was for has happened. Whoever ends it tells what.</summary>
    public static void EndLesson(this Change change, Id<Lesson> lesson) => change.Drop(TrainingState.Lessons, lesson);

    internal static void Add(Registry to)
    {
        to.Command<Teach>(
            (reading, teach) => reading.WhyNoLesson(teach.Pupil, teach.Teacher, AimOf(reading, teach), teach.InsteadOf),
            (change, teach) => change.BeginLesson(teach.Pupil, teach.Teacher, AimOf(change.Now, teach), teach.InsteadOf));
        to.Command<ChangeTeacher>(
            (reading, turn) => reading.Lesson(turn.Lesson) is not { } lesson ? NoSuchLesson
                : lesson.Teacher == turn.Teacher ? Refusal.Because("training/teaches-already", ("who", new Somebody(turn.Teacher)))
                : reading.WhyNoLesson(lesson.Pupil, turn.Teacher, Within(reading, lesson.Aim, turn.Teacher), turn.Lesson),
            (change, turn) => change.Put(TrainingState.Lessons, turn.Lesson, change.Now.Lesson(turn.Lesson)! with { Teacher = turn.Teacher, Aim = Within(change.Now, change.Now.Lesson(turn.Lesson)!.Aim, turn.Teacher) }));
        to.Command<ChangeTarget>(
            (reading, turn) => reading.Lesson(turn.Lesson) is not { } lesson ? NoSuchLesson
                : lesson.Aim is not LearnSkill aim ? Refusal.Because("training/no-level")
                : reading.WhyNoLesson(lesson.Pupil, lesson.Teacher, aim with { Target = turn.Level }, turn.Lesson),
            (change, turn) => change.Put(TrainingState.Lessons, turn.Lesson, change.Now.Lesson(turn.Lesson)! with { Aim = (LearnSkill)change.Now.Lesson(turn.Lesson)!.Aim with { Target = turn.Level } }));
        to.Command<StopLesson>((reading, stop) => reading.Lesson(stop.Lesson) is null ? NoSuchLesson : null, (change, stop) => change.Stop(change.Now.Lesson(stop.Lesson)!));
        to.Hear<UnitLeft>((change, left) => change.StopOf(left.Unit));
        to.Hear<StandingChanged>((change, changed) => change.StopOf(changed.Unit));
        to.Hear<LaidUp>((change, laid) => change.StopOf(laid.Unit));
        // The pupil's or the teacher's: a lesson goes on with any other skill they lose.
        to.Hear<SkillForgotten>((change, forgotten) =>
        {
            if (change.Now.LessonOf(forgotten.Unit) is { } lesson && lesson.Aim.TaughtWith(change.Now) == forgotten.Skill) change.Stop(lesson);
        });
        to.Condition<IsInLesson>((reading, asked, cast) => reading.LessonOf(cast.Who(asked.Who)) is not null);
    }

    /// <summary>Teacher and pupil of every lesson that goes on are at it this week, and not at their jobs.</summary>
    internal static void SeatAll(Change change)
    {
        // What all are doing is looked at before anybody is seated.
        (Lesson Lesson, Waits Why)[] lessons = [.. change.Now.AllLessons().Select(lesson => (lesson, change.Now.WhyWaits(lesson)))];
        foreach ((Lesson lesson, Waits why) in lessons)
        {
            if (why != Waits.No)
            {
                change.Tell(new LessonWaited(lesson, why));
                continue;
            }
            change.Put(TrainingState.Lessons, lesson.Id, lesson with { Carried = change.Now.CarriedInLessons(lesson.Pupil) });
            Duty atIt = new(DutyKind.InLesson, change.Now.Week());
            change.SetDuty(lesson.Pupil, atIt);
            change.SetDuty(lesson.Teacher, atIt with { Teaches = new(lesson.Building, lesson.Aim.TaughtWith(change.Now)) });
        }
    }

    internal static void PayAll(Change change)
    {
        foreach (Lesson lesson in change.Now.AllLessons())
        {
            if (lesson.Aim is not LearnSkill aim || change.Now.WhyAway(lesson.Pupil) != DutyKind.InLesson || change.Now.PartOf(lesson.Teacher) is not { } part) continue;
            Amount xp = change.GiveXp(lesson.Pupil, aim.Skill, change.Now.XpFor(lesson.Pupil, part.Output), Teacher.Lesson, aim.Goal(change.Now, lesson.Teacher), lesson.Carried);
            change.Tell(new LessonGiven(lesson.Pupil, lesson.Teacher, aim.Skill, xp));
        }
    }

    internal static void EndAll(Change change)
    {
        foreach (Lesson lesson in change.Now.AllLessons())
        {
            if (lesson.Aim is not LearnSkill aim || change.Now.OwnLevel(lesson.Pupil, aim.Skill) is var level && level < aim.Goal(change.Now, lesson.Teacher)) continue;
            change.EndLesson(lesson.Id);
            change.Tell(new LessonFinished(lesson.Pupil, lesson.Teacher, aim.Skill, aim.From, level));
        }
    }

    public static Lesson? Lesson(this Reading reading, Id<Lesson> lesson) => reading.Row(TrainingState.Lessons.Table, lesson);

    /// <summary>Where such a lesson is given. Nothing: it isn't built.</summary>
    public static Able<Teaches>? PlaceOf(this Reading reading, Id<Unit> pupil, Aim aim) => reading.Get(Places, aim.PlaceFor(reading, pupil));

    private static readonly Refusal NoSuchLesson = Refusal.Because("training/no-such-lesson");

    private static LearnSkill AimOf(Reading reading, Teach teach) => new(teach.Skill, teach.Level, reading.IsHere(teach.Pupil) ? reading.OwnLevel(teach.Pupil, teach.Skill) : 0);

    /// <summary>A new teacher who knows less brings the pupil as far as they can.</summary>
    private static Aim Within(Reading reading, Aim aim, Id<Unit> teacher) => aim is LearnSkill learn && reading.IsHere(teacher) ? learn with { Target = learn.Goal(reading, teacher) } : aim;

    private static void StopOf(this Change change, Id<Unit> unit)
    {
        if (change.Now.LessonOf(unit) is { } lesson) change.Stop(lesson);
    }

    private static void Stop(this Change change, Lesson lesson)
    {
        change.EndLesson(lesson.Id);
        change.Tell(new LessonStopped(lesson));
    }
}
