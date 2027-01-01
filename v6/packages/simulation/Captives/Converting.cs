using Misfits.Core;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;

namespace Misfits.Captives;

/// <summary>To make a captive one of us.</summary>
public sealed record Become(Standing As) : Aim
{
    public override Standing PlaceFor(Reading reading, Id<Unit> pupil) => As;

    public override Key<Skill> TaughtWith(Reading reading) => reading.WayTo(As).With;

    public override bool IsOneAtATime => true;

    public override Refusal? WhyNot(Reading reading, Id<Unit> pupil, Id<Unit> teacher)
    {
        Key<Skill> with = TaughtWith(reading);
        if (reading.WhyNotConverted(pupil) is { } no) return no;
        if (reading.Unit(teacher).Standing != Standing.Merc) return Refusal.Because("captives/only-mercs");
        return reading.SkillsOf(teacher).ContainsKey(with) ? null : Refusal.Because("training/lacks-skill", ("who", new Somebody(teacher)), ("skill", reading.NameOf(with)));
    }

    /// <summary>A bed or a cell. Who is at it already has one held for them, and gives it up to whoever takes their place.</summary>
    public override Refusal? WhyNoRoom(Reading reading, Lesson? stops) => reading.FreeBeds(As) > 0 || (stops?.Aim is Become other && other.As == As) ? null
        : Refusal.Because(As == Standing.Merc ? "captives/no-bed" : "captives/no-cell");
}

/// <summary>What becomes of a captive who is made one of us by somebody this good.</summary>
/// <param name="Work">What the teacher gets out of the week.</param>
/// <param name="Weeks">Until they have recovered.</param>
/// <param name="WorkLost">At first.</param>
/// <param name="MoodLost">Of the Morale or Terror their level needs, at first.</param>
/// <param name="Traits">Of theirs, that change any of it.</param>
public sealed record Aftermath(Amount Work, int Weeks, Share WorkLost, Share MoodLost, Seq<TraitInRecovery> Traits);

/// <summary>Somebody who could do it.</summary>
/// <param name="LeavesJob">The job that nobody does meanwhile.</param>
public sealed record Converter(Id<Unit> Teacher, Aftermath Aftermath, bool IsAway, Seat? LeavesJob);

/// <summary>A captive becomes a merc or a thrall in a week; how good the teacher is decides how long they need after it.</summary>
public static class Converting
{
    public static Aftermath AftermathFor(this Reading reading, Id<Unit> captive, Standing becomes, Id<Unit> teacher)
    {
        Become aim = new(becomes);
        return AftermathOf(reading, captive, becomes, reading.PlaceOf(captive, aim) is { } place ? reading.TeacherWork(teacher, place.Building.Kind, aim.TaughtWith(reading)) : Amount.Zero);
    }

    /// <summary>Everybody who could, if there is room for it: first who is at home, then who gets most done. Whoever is at it with them already is one of them.</summary>
    public static Seq<Converter> CouldConvert(this Reading reading, Id<Unit> captive, Standing becomes) => reading.Mercs()
        .Where(teacher => reading.WhyNotThem(captive, teacher, new Become(becomes), reading.LessonOf(captive)?.Id) is null)
        .Select(teacher => new Converter(teacher, reading.AftermathFor(captive, becomes, teacher), reading.IsAway(teacher), reading.SeatOf(teacher)))
        .OrderBy(one => one.IsAway).ThenByDescending(one => one.Aftermath.Work).ThenBy(one => one.LeavesJob is not null).ThenBy(one => one.Teacher)
        .ToSeq();

    /// <summary>Why nobody could make them one of us, however good.</summary>
    public static Refusal? WhyNotConverted(this Reading reading, Id<Unit> captive) => reading.WhyNotCaptive(captive)
        ?? (reading.LeavesBy(captive) is not null ? Pens.Leaves(captive) : reading.IsForBuyer(captive) ? Refusal.Because("captives/for-a-buyer", ("who", new Somebody(captive))) : null);

    internal static Conversion WayTo(this Reading reading, Standing standing) => reading.Defs<Conversion>().Single(way => way.As == standing);

    internal static void ConvertAll(Change change)
    {
        foreach (Lesson lesson in change.Now.AllLessons())
            if (lesson.Aim is Become aim && change.Now.WhyAway(lesson.Pupil) == DutyKind.InLesson && change.Now.PartOf(lesson.Teacher) is { } part)
                Convert(change, lesson, aim.As, AftermathOf(change.Now, lesson.Pupil, aim.As, part.Output));
    }

    internal static void Add(Registry to)
    {
        to.Command<Convert>(
            (reading, convert) => convert.As is Standing.Merc or Standing.Thrall ? reading.WhyNoLesson(convert.Captive, convert.Teacher, new Become(convert.As), convert.InsteadOf) : throw new ArgumentException($"Nobody is made a {convert.As}."),
            (change, convert) =>
            {
                change.HoldBed(convert.Captive, convert.As, from: convert.InsteadOf is { } other && change.Now.Lesson(other) is { Aim: Become } stops ? stops.Pupil : null);
                change.BeginLesson(convert.Captive, convert.Teacher, new Become(convert.As), convert.InsteadOf);
                // So it is written before they are one.
                if (convert.As == Standing.Thrall) change.AskThrallWords(convert.Captive);
            });
        to.Forbid<LetGo>((reading, free) => reading.LessonOf(free.Unit)?.Aim is Become ? Refusal.Because("training/in-a-lesson", ("who", new Somebody(free.Unit))) : null);
        to.Offer<Id<Unit>>((reading, unit) => reading.Unit(unit).Standing != Standing.Captive ? []
            : new[] { Standing.Merc, Standing.Thrall }.SelectMany(becomes => reading.CouldConvert(unit, becomes)
                .Where(best => reading.WhyNoLesson(unit, best.Teacher, new Become(becomes)) is null).Take(1).Select(best => new Convert(unit, becomes, best.Teacher))));
        to.Hear<LessonStopped>((change, stopped) =>
        {
            // Unless they began another at once, and have the bed for that one.
            if (stopped.Lesson.Aim is Become && change.Now.IsHere(stopped.Lesson.Pupil) && change.Now.LessonOf(stopped.Lesson.Pupil)?.Aim is not Become) change.GiveUpBed(stopped.Lesson.Pupil);
        });
    }

    private static void Convert(Change change, Lesson lesson, Standing becomes, Aftermath after)
    {
        // The lesson first: a pupil who changes what they are would have it stopped.
        change.EndLesson(lesson.Id);
        change.ChangeStanding(lesson.Pupil, becomes);
        change.BeginRecovery(lesson.Pupil, becomes, after);
        change.Tell(new Converted(lesson.Pupil, becomes, lesson.Teacher, after.Weeks));
    }

    internal static Aftermath AftermathOf(Reading reading, Id<Unit> captive, Standing becomes, Amount work)
    {
        Seq<Key<Trait>> theirs = reading.Unit(captive).Traits;
        Seq<TraitInRecovery> traits = reading.Defs<TraitInRecovery>().Where(row => row.Becomes == becomes && theirs.Contains(row.Trait)).ToSeq();
        Seq<RecoveryTime> times = reading.Defs<RecoveryTime>();
        RecoveryTime time = times.Where(one => one.Work <= work).MaxBy(one => one.TeacherLevel) ?? times.MinBy(one => one.TeacherLevel)!;
        Int128 weeks = (Int128)time.Weeks[reading.StarOf(captive).Place] * All(row => row.Weeks).Parts;
        Share lost = reading.The<CaptiveNumbers>().WorkLost * All(row => row.Work);
        return new(work, (int)Math.Max(1, (long)((weeks + Share.Whole - 1) / Share.Whole)), lost > Share.All ? Share.All : lost, Share.Percent(-reading.Def(reading.WayTo(becomes).Mood).Points) * All(row => row.Mood), traits);

        Share All(Func<TraitInRecovery, Share> of) => traits.Aggregate(Share.All, (all, row) => all * of(row));
    }
}
