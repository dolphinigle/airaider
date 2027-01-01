using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Training.Tests;

public sealed class LessonsTests
{
    private static readonly Key<BuildingKind> Hall = new("training-ground"), Yard = new("training-pit");
    private static readonly Key<Skill> Melee = new("melee"), Nature = new("nature");
    private static readonly Role<Id<Unit>> A = new("A");

    [Fact]
    public void MercsLearnInTheHallAndThrallsInTheYard()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3), cid = game.JoinsPlain(Standing.Thrall, "melee", 3);
        Assert.Equal("fort/not-built", game.Refused(new Teach(cid, Melee, ann, 5)));
        game.Must(new Teach(bob, Melee, ann, 5));
        Assert.Equal(Hall, game.Now.LessonOf(bob)!.Building);
        game.Must(new StopLesson(game.Now.LessonOf(bob)!.Id));
        game.Do(change => change.Build(Yard));
        game.Must(new Teach(cid, Melee, ann, 5));
        Assert.Equal(Yard, game.Now.LessonOf(ann)!.Building);
    }

    /// <summary>A potion can take a skill away. What isn't known any more is neither learned nor taught; any other lesson goes on.</summary>
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void WhoForgetsTheSkillStopsTheLesson(bool isPupil)
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        Key<Skill> cooking = new("cooking"), alchemy = new("alchemy");
        game.Learns(ann, "cooking", 8);
        game.Learns(bob, "cooking", 3);
        game.Must(new Teach(bob, cooking, ann, 5));
        Id<Unit> who = isPupil ? bob : ann;
        game.Learns(who, "alchemy", 3);
        Assert.Empty(game.Do(change => change.ForgetSkill(who, alchemy)).OfType<LessonStopped>());
        Assert.Single(game.Do(change => change.ForgetSkill(who, cooking)).OfType<LessonStopped>());
        Assert.Null(game.Now.LessonOf(bob));
    }

    [Fact]
    public void AThrallTeachesAMerc()
    {
        TestGame game = New(Hall);
        Id<Unit> cid = game.JoinsPlain(Standing.Thrall, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        game.Must(new Teach(bob, Melee, cid, 8));
    }

    [Fact]
    public void TwoLessonsAtOnceInEachBuilding()
    {
        TestGame game = New(Hall, Yard);
        for (int lesson = 0; lesson < 2; lesson++) game.Must(new Teach(game.JoinsPlain(Standing.Merc, "melee", 3), Melee, game.JoinsPlain(Standing.Merc, "melee", 8), 5));
        Id<Unit> pupil = game.JoinsPlain(Standing.Merc, "melee", 3), thrall = game.JoinsPlain(Standing.Thrall, "melee", 3), teacher = game.JoinsPlain(Standing.Merc, "melee", 8);
        Assert.Equal("training/no-place", game.Refused(new Teach(pupil, Melee, teacher, 5)));
        game.Must(new Teach(thrall, Melee, teacher, 5));
    }

    [Fact]
    public void ALessonMayTakeThePlaceOfAnother()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3), cid = game.JoinsPlain(Standing.Merc, "melee", 4);
        game.Must(new Teach(bob, Melee, ann, 5));
        Lesson first = game.Now.LessonOf(ann)!;
        Assert.Equal("training/in-a-lesson", game.Refused(new Teach(cid, Melee, ann, 5)));
        Seq<Fact> facts = game.Must(new Teach(cid, Melee, ann, 5) { InsteadOf = first.Id });
        Assert.Equal(first, Assert.Single(facts.OfType<LessonStopped>()).Lesson);
        Assert.Equal((null, cid), (game.Now.LessonOf(bob), game.Now.LessonOf(ann)!.Pupil));
    }

    [Fact]
    public void NobodyIsInTwoLessons()
    {
        TestGame game = New(Hall, Yard);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 5), cid = game.JoinsPlain(Standing.Thrall, "melee", 3);
        game.Must(new Teach(bob, Melee, ann, 8));
        Assert.Equal("training/in-a-lesson", game.Refused(new Teach(cid, Melee, ann, 5)));
        Assert.Equal("training/in-a-lesson", game.Refused(new Teach(cid, Melee, bob, 5)));
    }

    [Fact]
    public void WhoCantTeachOrLearn()
    {
        TestGame game = New(Hall, Yard);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3), captive = game.JoinsPlain(Standing.Captive, "melee", 9);
        Id<Unit> cid = game.JoinsPlain(Standing.Thrall, "intimidation", 2), dag = game.JoinsPlain(Standing.Merc, "intimidation", 6);
        Assert.Equal("training/teaches-themselves", game.Refused(new Teach(ann, Melee, ann, 9)));
        Assert.Equal("training/captives-dont-teach", game.Refused(new Teach(bob, Melee, captive, 5)));
        Assert.Equal("training/captives-learn-nothing", game.Refused(new Teach(captive, Melee, ann, 5)));
        Assert.Equal("training/lacks-skill", game.Refused(new Teach(bob, Nature, ann, 5)));
        Assert.Equal("training/not-for-thralls", game.Refused(new Teach(cid, new("intimidation"), dag, 5)));
        Assert.Equal("training/not-better", game.Refused(new Teach(ann, Melee, bob, 9)));
        Assert.Equal("training/knows-that", game.Refused(new Teach(bob, Melee, ann, 3)));
        Assert.Equal("training/too-high", game.Refused(new Teach(bob, Melee, ann, 9)));
    }

    [Fact]
    public void WhoeverIsLaidUpHasNoLesson()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        game.Must(new Teach(bob, Melee, ann, 5));
        while (!game.Now.IsLaidUp(ann)) game.Hurt(ann, 1);
        Assert.Null(game.Now.LessonOf(bob));
        Assert.Equal("training/laid-up", game.Refused(new Teach(bob, Melee, ann, 5)));
    }

    [Fact]
    public void ALessonStopsWhenOneOfTheTwoGoes()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        game.Must(new Teach(bob, Melee, ann, 5));
        Assert.Single(game.Do(change => change.Leave(ann, Departure.Dismissed)).OfType<LessonStopped>());
        Assert.Empty(game.Now.AllLessons());
    }

    [Fact]
    public void AWeekGivesTenXpForEachWorkOfTheTeacher()
    {
        TestGame game = With(Yard, 3);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Thrall, "melee", 5);
        game.Must(new Teach(bob, Melee, ann, 8));
        Amount work = game.Now.WorkIn(ann, Yard, Melee).Total, expected = new(work.Hundredths * 12);
        Assert.Equal(expected, game.Now.ProspectOf(game.Now.LessonOf(bob)!)!.XpAWeek);
        Assert.Equal(expected, Assert.Single(game.Week().OfType<LessonGiven>()).Xp);
        Assert.Equal((Melee, new(expected.Hundredths / 10)), (game.Now.PartOf(ann)!.Skill, game.Now.PartOf(ann)!.Output));
    }

    [Fact]
    public void ItEndsWhereTheTeacherIsNoBetter()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 6), bob = game.JoinsPlain(Standing.Merc, "melee", 5), cid = game.JoinsPlain(Standing.Merc, "melee", 8);
        game.Must(new Teach(bob, Melee, cid, 8));
        Lesson lesson = game.Now.LessonOf(bob)!;
        game.Must(new ChangeTeacher(lesson.Id, ann));
        Assert.Equal(new LearnSkill(Melee, 6, 5), game.Now.LessonOf(ann)!.Aim);
        int weeks = game.Now.ProspectOf(game.Now.LessonOf(bob)!)!.Weeks!.Value;
        LessonFinished? done = null;
        for (int week = 1; week <= weeks; week++)
        {
            Assert.Null(done);
            done = game.Week().OfType<LessonFinished>().SingleOrDefault();
        }
        Assert.Equal(new(bob, ann, Melee, 5, 6), done);
        Assert.Equal(new(6, Amount.Zero), (game.Now.SkillsOf(bob)[Melee].Level, game.Now.SkillsOf(bob)[Melee].Xp));
        Assert.Null(game.Now.LessonOf(ann));
    }

    [Fact]
    public void BothAreAwayFromTheirJobsAndBackByThemselves()
    {
        TestGame game = New(Hall, Farm);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 5);
        game.Must(new GiveJob(ann, Laborer));
        game.Must(new GiveJob(bob, Farmer));
        game.Must(new Teach(bob, Melee, ann, 8));
        game.Do(TrainingModule.SeatLessons);
        Assert.Equal((DutyKind.InLesson, DutyKind.InLesson), (game.Now.WhyAway(ann), game.Now.WhyAway(bob)));
        game.NextWeek();
        Assert.Equal((false, Laborer, Farmer), (game.Now.IsAway(ann) || game.Now.IsAway(bob), game.Now.SeatOf(ann), game.Now.SeatOf(bob)));
    }

    [Theory]
    [InlineData(true, DutyKind.OnQuest, Waits.PupilAway)]
    [InlineData(true, DutyKind.OnLoan, Waits.PupilAway)]
    [InlineData(false, DutyKind.Escaped, Waits.TeacherAway)]
    public void ItWaitsForWhoeverIsAway(bool isPupil, DutyKind duty, Waits why)
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 5);
        game.Must(new GiveJob(isPupil ? ann : bob, Laborer));
        game.Must(new Teach(bob, Melee, ann, 8));
        game.Do(change => change.SetDuty(isPupil ? bob : ann, new(duty)));
        Seq<Fact> facts = game.Week();
        Assert.Equal(why, Assert.Single(facts.OfType<LessonWaited>()).Why);
        Assert.Empty(facts.OfType<LessonGiven>());
        Assert.NotNull(game.Now.LastWork(WorkYard)!.Parts.SingleOrDefault(part => part.Unit == (isPupil ? ann : bob)));
        game.Do(change => change.EndDuty(isPupil ? bob : ann));
        Assert.Single(game.Week().OfType<LessonGiven>());
    }

    [Fact]
    public void ItWaitsForWhoeverLiesInTheInfirmary()
    {
        TestGame game = New(Hall, new Key<BuildingKind>("infirmary"));
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 5);
        game.Must(new Teach(bob, Melee, ann, 8));
        game.Hurt(ann, 1);
        game.Must(new GiveJob(ann, new(new("infirmary"), "patient")));
        Assert.Equal(Waits.TeacherInBed, game.Now.WhyWaits(game.Now.LessonOf(bob)!));
    }

    [Fact]
    public void NextWeeksMoraleCountsWhenItCarriesMore()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 9), bob = game.JoinsPlain(Standing.Merc, "melee", 6);
        game.Must(new Teach(bob, Melee, ann, 9));
        Lesson lesson = game.Now.LessonOf(bob)!;
        Carry(now: 6, next: 6);
        Assert.Equal(Waits.AtCarried, game.Now.WhyWaits(lesson));
        Carry(now: 6, next: 8);
        Assert.Equal((Waits.No, 8), (game.Now.WhyWaits(lesson), game.Now.ProspectOf(lesson)!.UpTo));
        Carry(now: 8, next: 6);
        Assert.True(game.Now.RunsThisWeek(lesson));

        void Carry(int now, int next) => game.Do(change => change.SetCarried(bob, now, next));
    }

    /// <summary>What the lesson was seated by it is paid by: the week's end may find their Morale lower.</summary>
    [Fact]
    public void MoraleThatFallsMeanwhileDoesNotSpoilTheWeek()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 9), bob = game.JoinsPlain(Standing.Merc, "melee", 6);
        game.Must(new Teach(bob, Melee, ann, 9));
        Carry(now: 8, next: 5);
        game.Do(TrainingModule.SeatLessons);
        foreach (Step step in game.Now.Run()) game.Do(step);
        Carry(now: 5, next: 5);
        Assert.True(Assert.Single(game.Do(TrainingModule.LessonsPay).OfType<LessonGiven>()).Xp > Amount.Zero);
        game.NextWeek();
        Assert.Equal(Waits.AtCarried, game.Now.WhyWaits(game.Now.LessonOf(bob)!));

        void Carry(int now, int next) => game.Do(change => change.SetCarried(bob, now, next));
    }

    [Fact]
    public void TheBestTeacherGoesFurthest()
    {
        TestGame game = New(Hall);
        Id<Unit> bob = game.JoinsPlain(Standing.Merc, "melee", 3), ann = game.JoinsPlain(Standing.Merc, "melee", 6), cid = game.JoinsPlain(Standing.Merc, "melee", 9), dag = game.JoinsPlain(Standing.Merc, "melee", 9);
        game.Must(new GiveJob(cid, Laborer));
        Assert.Equal([dag, cid, ann], game.Now.CouldTeach(bob, Melee).Select(choice => choice.Teacher));
        Assert.Equal((dag, Laborer), (game.Now.BestTeacher(bob, Melee)!.Teacher, game.Now.CouldTeach(bob, Melee)[1].LeavesJob));
    }

    [Fact]
    public void TheMainSkillCountsMost()
    {
        TestGame game = New(Hall);
        Id<Unit> bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        game.JoinsPlain(Standing.Merc, "melee", 5);
        game.JoinsPlain(Standing.Merc, "nature", 8);
        game.Knows(bob, "nature", 3);
        bool isMelee = game.Now.Unit(bob).MainSkill == Melee;
        // Two levels of the main skill, three times: 6. Five of the other: 5.
        Assert.Equal(isMelee ? Melee : Nature, game.Now.BestLesson(bob)!.Skill);
        Assert.Contains(bob, game.Now.MostToGain());
    }

    [Fact]
    public void WhyNobodyCanTeachIsSaid()
    {
        TestGame game = New(Hall);
        Id<Unit> bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        Assert.Equal("training/nobody-better", Assert.Single(game.Now.CouldLearn(bob)).WhyNot!.Why.Key);
        game.JoinsPlain(Standing.Merc, "melee", 8);
        Chance chance = Assert.Single(game.Now.CouldLearn(bob));
        Assert.Equal((null, 5), (chance.WhyNot, chance.Levels));
    }

    [Fact]
    public void WhoeverTeachesOrLearnsIsInALesson()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 5);
        Assert.False(game.Now.Holds([new IsInLesson(A)], Cast.Nobody.With(A, ann)));
        game.Must(new Teach(bob, Melee, ann, 8));
        Assert.True(game.Now.Holds([new IsInLesson(A)], Cast.Nobody.With(A, ann)));
        Assert.True(game.Now.Holds([new IsInLesson(A)], Cast.Nobody.With(A, bob)));
    }

    /// <summary>Every fort of a hundred asks this when the player opens the screen.</summary>
    [Fact]
    public void WhoGainsMostIsKnownAtOnce()
    {
        TestGame game = New(Hall, Yard);
        for (int one = 0; one < 100; one++)
        {
            Id<Unit> unit = game.Joins(one % 2 == 0 ? Standing.Merc : Standing.Thrall);
            foreach (Key<Skill> skill in game.Now.SkillsOf(unit).Keys) game.Knows(unit, skill.Name, 1 + one % 10);
        }
        game.Now.MostToGain();
        game.Do(change => change.Leave(game.Now.Here()[0], Departure.Dismissed));
        Seq<Id<Unit>> most = [];
        // It takes 7. Ten times as much was once the case.
        Assert.InRange(MemoryUse.Megabytes(() => most = game.Now.MostToGain()), 0, 15);
        Assert.NotEmpty(most);
    }

    [Theory]
    [InlineData(30)]
    [InlineData(7.77)]
    [InlineData(0.5)]
    public void TheWeeksLeftAreThoseItTakes(double xp)
    {
        TestGame game = New();
        Id<Unit> bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        int? weeks = game.Now.WeeksUntil(game.Now.SkillsOf(bob)[Melee], 6, Much(xp), carried: 100, within: 99);
        int took = 0;
        while (took < 99 && game.Now.SkillsOf(bob)[Melee].Level < 6)
        {
            game.Do(change => change.GiveXp(bob, Melee, Much(xp), Teacher.Lesson, upTo: 6));
            took++;
        }
        Assert.Equal(game.Now.SkillsOf(bob)[Melee].Level == 6 ? took : null, weeks);
    }
}
