using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Views;

/// <summary>How far a lesson could take a skill now.</summary>
/// <param name="Own">The level they have learned: what a lesson raises.</param>
/// <param name="UpTo">None: no further, and why.</param>
public sealed record LearnView(Key<Skill> Skill, int Own, int? UpTo, Line? WhyNot);

/// <summary>What lessons could do for somebody. Nothing for a captive, who can only become one of us.</summary>
/// <param name="Skills">As their skills are ordered.</param>
/// <param name="Best">The lesson that would bring them most. None: nothing would, or they can't have one now.</param>
/// <param name="Gain">How much it counts.</param>
public sealed record LearnsView(Seq<LearnView> Skills, Key<Skill>? Best, int Gain);

/// <summary>What a lesson is for.</summary>
public abstract record LessonFor
{
    public sealed record ALevel(Named<Skill> Skill, int From, int To) : LessonFor;
    public sealed record Becoming(Standing As) : LessonFor;
}

/// <summary>A lesson that runs.</summary>
/// <param name="Weeks">This one counted. None: it gets nowhere as things are.</param>
/// <param name="Gone">How much of it is done.</param>
/// <param name="WhyWaits">It doesn't go on this week.</param>
public sealed record LessonView(Id<Lesson> Lesson, LessonFor For, FaceView Pupil, FaceView Teacher, int? Weeks, Share Gone, Line? WhyWaits);

/// <summary>A building where lessons are given.</summary>
/// <param name="Places">None: a free one.</param>
/// <param name="IsBuilt">Otherwise nobody learns there, and its places say so.</param>
public sealed record SchoolView(Key<BuildingKind> Building, Line Name, int Tier, Standing Whom, Seq<LessonView?> Places, bool IsBuilt);

/// <param name="People">Everybody who could be a pupil in a building that stands, captives too.</param>
public sealed record TeachingView(Seq<PersonView> People, Seq<SchoolView> Schools);

/// <summary>The lesson the player thinks of.</summary>
/// <param name="For">None: what is best for them.</param>
/// <param name="Teacher">None: the best.</param>
public sealed record LessonAsked(Id<Unit> Pupil, LessonWish? For, Id<Unit>? Teacher = null);

public abstract record LessonWish
{
    /// <param name="UpTo">None: as far as anybody can bring them.</param>
    public sealed record Learn(Key<Skill> Skill, int? UpTo = null) : LessonWish;
    public sealed record Become(Standing As) : LessonWish;
}

/// <summary>Somebody who could teach it.</summary>
/// <param name="Level">In the skill it is taught with.</param>
/// <param name="UpTo">They can't bring the pupil to the goal, only so far.</param>
/// <param name="Weeks">Of the lesson; of a captive, until they have recovered. None: it never gets there.</param>
public sealed record TeacherView(PersonView Who, int Level, int? UpTo, int? Weeks);

/// <summary>Where a lesson is to lead, and how far it could.</summary>
/// <param name="Carried">The level their Morale or Terror lets them use. None: every level.</param>
public sealed record LessonGoalView(Named<Skill> Skill, int Own, int Goal, int Most, int? Carried)
{
    public bool CanBeLess => Goal > Own + 1;
    public bool CanBeMore => Goal < Most;
}

/// <summary>Somebody whose work is left undone meanwhile.</summary>
public sealed record LeftWork(FaceView Who, Key<BuildingKind> Building);

/// <summary>To stop this one for it.</summary>
public sealed record InsteadOf(LessonView Lesson, Command Does);

/// <summary>A lesson before it begins, or one that runs: everything the card beside the list says, and the commands of its buttons.</summary>
/// <param name="With">The key of the skill it is taught with.</param>
/// <param name="Teachers">The best first.</param>
/// <param name="Teacher">The one it would be.</param>
/// <param name="Weeks">It takes. None: it never gets there, or there is nobody to teach it.</param>
/// <param name="Start">None: it can't begin, or not without stopping another.</param>
/// <param name="Instead">Each running one that could stop for it, when there is no room otherwise.</param>
/// <param name="WhyNot">Why it can't begin at all.</param>
public sealed record LessonCardView(PersonView Pupil, LessonWish For, Named<Skill> With, Seq<TeacherView> Teachers, TeacherView? Teacher, int? Weeks, Seq<LeftWork> LeftWork, Command? Start, Seq<InsteadOf> Instead, Line? WhyNot)
{
    /// <summary>None: a captive has none.</summary>
    public LessonGoalView? Goal { get; init; }
    /// <summary>Only of a captive.</summary>
    public RecoveryView? Recovery { get; init; }
    /// <summary>It is this one, which runs already. What is changed of it holds at once.</summary>
    public LessonView? Running { get; init; }
}

/// <summary>The screen on which lessons are given: who would gain by one, which run, and one of them in full.</summary>
public static class TeachingShown
{
    private static readonly Derived<Id<Unit>, PersonView> Pupil = new("somebody who could learn", (reading, unit) => reading.PersonView(unit) with { Learns = Learns(reading, unit) });
    private static readonly Derived<TheGame, TeachingView> Page = new("the teaching screen", (reading, _) => View(reading));

    public static TeachingView TeachingView(this Reading reading) => reading.Get(Page);

    /// <summary>All that is slow about it, somebody at a time. Whoever has done them all gets it at once.</summary>
    public static IEnumerable<Action> TeachingAhead(this Reading reading) => Pupils(reading, Taught(Schools(reading))).Select(unit => (Action)(() => reading.Get(Pupil, unit)));

    /// <summary>What they want at first: their best lesson; else their main skill. A captive would rather be won over, where that can be.</summary>
    public static LessonWish FirstWish(this Reading reading, Id<Unit> pupil) => reading.Unit(pupil) switch
    {
        _ when reading.OwnLesson(pupil) is { } runs => WishOf(runs),
        { Standing: Standing.Captive } => new LessonWish.Become(reading.PlaceOf(pupil, new Become(Standing.Merc)) is null ? Standing.Thrall : Standing.Merc),
        Unit unit => new LessonWish.Learn(reading.BestLesson(pupil)?.Skill ?? unit.MainSkill),
    };

    public static LessonCardView LessonCard(this Reading reading, LessonAsked asked) => (asked.For ?? reading.FirstWish(asked.Pupil)) switch
    {
        LessonWish.Learn learn => LearnCard(reading, asked, learn),
        LessonWish.Become become => BecomeCard(reading, asked, become),
        _ => throw new ArgumentOutOfRangeException(nameof(asked)),
    };

    private static TeachingView View(Reading reading)
    {
        Seq<SchoolView> schools = Schools(reading);
        return new(Pupils(reading, Taught(schools)).Select(unit => reading.Get(Pupil, unit)).ToSeq(), schools);
    }

    private static Seq<SchoolView> Schools(Reading reading) => (
        from kind in reading.Defs<BuildingKind>()
        from teaches in kind.Can.OfType<Teaches>()
        orderby kind.Order
        select School(reading, kind.Key, teaches)).ToSeq();

    private static HashSet<Standing> Taught(Seq<SchoolView> schools) => [.. schools.Where(school => school.IsBuilt).Select(school => school.Whom)];

    /// <summary>A captive becomes what the building is for, so either will do.</summary>
    private static IEnumerable<Id<Unit>> Pupils(Reading reading, HashSet<Standing> taught) =>
        reading.Company().Where(unit => taught.Contains(reading.Unit(unit).Standing)).Concat(taught.Count > 0 ? reading.NewestCaptives() : []);

    private static SchoolView School(Reading reading, Key<BuildingKind> building, Teaches teaches)
    {
        LessonView[] run = [.. reading.AllLessons().Where(lesson => lesson.Building == building).Select(lesson => Lesson(reading, lesson))];
        return new(building, reading.BuildingName(building), reading.Standing(building)?.Tier ?? 1, teaches.Whom, [.. run, .. Enumerable.Repeat<LessonView?>(null, Math.Max(0, teaches.Places - run.Length))], reading.Standing(building) is not null);
    }

    private static LearnsView Learns(Reading reading, Id<Unit> unit)
    {
        Dictionary<Key<Skill>, Chance> chances = reading.CouldLearn(unit).ToDictionary(chance => chance.Skill);
        Chance? best = reading.LessonOf(unit) is null && !reading.IsLaidUp(unit) ? reading.BestLesson(unit) : null;
        return new(reading.PersonView(unit).Skills.Where(skill => chances.ContainsKey(skill.Skill)).Select(skill => One(chances[skill.Skill])).ToSeq(), best?.Skill, best?.Gain ?? 0);

        static LearnView One(Chance chance) => new(chance.Skill, chance.Level, chance.Levels > 0 ? chance.Level + chance.Levels : null, chance.WhyNot?.Why);
    }

    private static LessonView Lesson(Reading reading, Lesson lesson)
    {
        Waits waits = reading.WhyWaits(lesson);
        (LessonFor what, int? weeks, Share gone) = lesson.Aim is LearnSkill aim
            ? (new LessonFor.ALevel(Named(reading, aim.Skill), aim.From, aim.Target), reading.ProspectOf(lesson)?.Weeks, Gone(reading, lesson.Pupil, aim))
            : ((LessonFor)new LessonFor.Becoming(((Become)lesson.Aim).As), (int?)1, Share.None);
        return new(lesson.Id, what, reading.Face(lesson.Pupil), reading.Face(lesson.Teacher), weeks, gone, waits == Waits.No ? null : WhyWaits(lesson, waits));
    }

    /// <summary>Counted in levels, and the one they are at by what they have learned of it.</summary>
    private static Share Gone(Reading reading, Id<Unit> pupil, LearnSkill aim)
    {
        OwnSkill skill = reading.SkillsOf(pupil)[aim.Skill];
        Amount levels = Amount.Of(skill.Level - aim.From) + Amount.Of(1) * (skill.Xp / reading.XpToRise(skill.Level)).AsShare(), all = Amount.Of(Math.Max(1, aim.Target - aim.From));
        return levels <= Amount.Zero ? Share.None : levels >= all ? Share.All : (levels / all).AsShare();
    }

    internal static Line WhyWaits(Lesson lesson, Waits waits) => waits switch
    {
        Waits.PupilAway => Line.Of("training/waits/away", ("who", new Somebody(lesson.Pupil))),
        Waits.TeacherAway => Line.Of("training/waits/away", ("who", new Somebody(lesson.Teacher))),
        Waits.PupilInBed => Line.Of("training/waits/in-bed", ("who", new Somebody(lesson.Pupil))),
        Waits.TeacherInBed => Line.Of("training/waits/in-bed", ("who", new Somebody(lesson.Teacher))),
        Waits.AtCarried => Line.Of("training/at-carried", ("who", new Somebody(lesson.Pupil))),
        _ => Line.Of("training/not-better", ("who", new Somebody(lesson.Teacher))),
    };

    /// <summary>The lesson with the teacher it would be.</summary>
    /// <param name="Begin">By stopping this one first, or none.</param>
    private sealed record Way(Aim Aim, Id<Unit> Teacher, Func<Id<Lesson>?, Command> Begin);

    private static LessonCardView LearnCard(Reading reading, LessonAsked asked, LessonWish.Learn learn)
    {
        Chance chance = reading.CouldLearn(asked.Pupil).First(one => one.Skill == learn.Skill);
        Lesson? runs = reading.OwnLesson(asked.Pupil) is { Aim: LearnSkill now } own && now.Skill == learn.Skill ? own : null;
        int most = chance.Most, wanted = learn.UpTo ?? (runs?.Aim as LearnSkill)?.Target ?? chance.Best?.Prospect.UpTo ?? most;
        int goal = Math.Clamp(wanted, Math.Min(chance.Level + 1, most), most);
        Seq<TeacherView> teachers = reading.CouldTeach(asked.Pupil, learn.Skill, goal)
            .Select(one => new TeacherView(reading.PersonView(one.Teacher), one.Level, one.Prospect.UpTo < goal ? one.Prospect.UpTo : null, one.Prospect.Weeks)).ToSeq();
        TeacherView? teacher = Chosen(teachers, asked, runs);
        Way? way = null;
        if (teacher is not null)
        {
            int level = teacher.UpTo ?? goal;
            way = new(new LearnSkill(learn.Skill, level, chance.Level), teacher.Who.Unit, other => new Teach(asked.Pupil, learn.Skill, teacher.Who.Unit, level) { InsteadOf = other });
        }
        LessonCardView card = new(reading.PersonView(asked.Pupil), learn, Named(reading, learn.Skill), teachers, teacher, teacher?.Weeks, LeftWorkOf(reading, asked.Pupil, teacher), null, [], chance.WhyNot?.Why)
        {
            Goal = new(Named(reading, learn.Skill), chance.Level, goal, most, reading.CarriedInLessons(asked.Pupil) is var carried && carried < int.MaxValue ? carried : null),
        };
        return WithButtons(reading, card, runs, way);
    }

    private static LessonCardView BecomeCard(Reading reading, LessonAsked asked, LessonWish.Become become)
    {
        Become aim = new(become.As);
        Key<Skill> with = aim.TaughtWith(reading);
        Lesson? runs = reading.OwnLesson(asked.Pupil) is { Aim: Become now } own && now.As == become.As ? own : null;
        Seq<Converter> could = reading.CouldConvert(asked.Pupil, become.As);
        Seq<TeacherView> teachers = could.Select(one => new TeacherView(reading.PersonView(one.Teacher), reading.SkillsOf(one.Teacher)[with].Level, null, one.Aftermath.Weeks)).ToSeq();
        TeacherView? teacher = Chosen(teachers, asked, runs);
        Way? way = teacher is null ? null : new(aim, teacher.Who.Unit, other => new Captives.Convert(asked.Pupil, become.As, teacher.Who.Unit) { InsteadOf = other });
        Line? no = reading.WhyNotConverted(asked.Pupil)?.Why ?? (teacher is null ? Line.Of("captives/nobody-can", ("skill", reading.NameOf(with))) : null);
        LessonCardView card = new(reading.PersonView(asked.Pupil), become, Named(reading, with), teachers, teacher, teacher is null ? null : 1, LeftWorkOf(reading, asked.Pupil, teacher), null, [], no)
        {
            Recovery = teacher is null ? null : reading.View(become.As, could.First(one => one.Teacher == teacher.Who.Unit).Aftermath),
        };
        return WithButtons(reading, card, runs, way);
    }

    private static TeacherView? Chosen(Seq<TeacherView> teachers, LessonAsked asked, Lesson? runs) =>
        teachers.FirstOrDefault(one => one.Who.Unit == (asked.Teacher ?? runs?.Teacher)) ?? teachers.FirstOrDefault();

    private static Seq<LeftWork> LeftWorkOf(Reading reading, Id<Unit> pupil, TeacherView? teacher) => new[] { teacher?.Who.Unit, pupil }.OfType<Id<Unit>>()
        .Select(unit => (Unit: unit, Seat: reading.SeatOf(unit))).Where(one => one.Seat is not null).Select(one => new LeftWork(reading.Face(one.Unit), one.Seat!.Building)).ToSeq();

    /// <summary>What can be done with it: begin it, or begin it instead of another; or why neither.</summary>
    private static LessonCardView WithButtons(Reading reading, LessonCardView card, Lesson? runs, Way? way)
    {
        if (runs is not null) return card with { Running = Lesson(reading, runs), WhyNot = null };
        if (way is null || card.WhyNot is not null) return card;
        // Whoever is in another lesson, as pupil or as teacher, can only leave that one for it.
        Lesson? other = reading.LessonOf(card.Pupil.Unit);
        if (reading.WhyNotThem(card.Pupil.Unit, way.Teacher, way.Aim, other?.Id) is { } notThey) return card with { WhyNot = notThey.Why };
        Refusal? full = reading.WhyNoRoom(card.Pupil.Unit, way.Aim, other?.Id);
        if (other is null && full is null) return reading.Refuse(way.Begin(null)) is { } never ? card with { WhyNot = never.Why } : card with { Start = way.Begin(null) };
        Seq<Lesson> stops = other is null ? reading.CouldStopFor(card.Pupil.Unit, way.Aim) : full is null ? [other] : [];
        // Other systems may forbid it too: who is promised to a client can't be converted.
        Refusal? no = stops.Count == 0 ? full : reading.Refuse(way.Begin(stops[0].Id));
        return no is not null ? card with { WhyNot = no.Why } : card with { Instead = stops.Select(lesson => new InsteadOf(Lesson(reading, lesson), way.Begin(lesson.Id))).ToSeq() };
    }

    private static Lesson? OwnLesson(this Reading reading, Id<Unit> pupil) => reading.LessonOf(pupil) is { } lesson && lesson.Pupil == pupil ? lesson : null;

    private static LessonWish WishOf(Lesson lesson) => lesson.Aim is LearnSkill aim ? new LessonWish.Learn(aim.Skill, aim.Target) : new LessonWish.Become(((Become)lesson.Aim).As);

    private static Named<Skill> Named(Reading reading, Key<Skill> skill) => new(skill, reading.NameOf(skill));
}
