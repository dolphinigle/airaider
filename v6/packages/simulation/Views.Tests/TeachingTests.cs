using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Training;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The teaching screen: who could learn how much, and a lesson in full before it begins. Every button it offers must hold what it says.</summary>
public sealed class TeachingTests
{
    private static readonly Key<BuildingKind> Hall = new("training-ground"), Yard = new("training-pit");
    private static readonly Key<Skill> Melee = new("melee");

    [Fact]
    public void WhoseBuildingDoesNotStandIsNotThere()
    {
        TestGame game = New(Yard);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), thrall = game.JoinsPlain(Standing.Thrall, "melee", 3), captive = game.Joins(Standing.Captive);
        TeachingView page = game.Now.TeachingView();
        Assert.Equal([thrall, captive], page.People.Select(person => person.Unit));
        Assert.Equal([(Hall, false, 2), (Yard, true, 2)], page.Schools.Select(school => (school.Building, school.IsBuilt, school.Places.Count)).OrderBy(school => school.IsBuilt));
        // She teaches all the same.
        Assert.Equal(ann, game.Now.LessonCard(new(thrall, game.Now.FirstWish(thrall))).Teacher!.Who.Unit);
        Assert.Empty(New().Now.TeachingView().People);
    }

    [Fact]
    public void TheRowsSayHowFarALessonCouldTakeThem()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 8), bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        Assert.Equal([new LearnView(Melee, 3, 8, null)], Of(bob).Skills);
        LearnView best = Assert.Single(Of(ann).Skills);
        Assert.Equal((8, null, "training/nobody-better"), (best.Own, best.UpTo, best.WhyNot!.Key));
        Assert.Equal((null, 0), (Of(ann).Best, Of(ann).Gain));
        Assert.Equal([bob, ann], game.Now.TeachingView().People.By(new([], new(SortKind.Gain))).Select(person => person.Unit));
        // In the best of moods every level can be used, so there is no number to show.
        Assert.Null(CarriedFor(bob));
        game.Do(change => change.SetCarried(bob, 5, 5));
        Assert.Equal(5, CarriedFor(bob));
        Assert.Equal(5, Assert.Single(Of(bob).Skills).UpTo);

        int? CarriedFor(Id<Unit> unit) => game.Now.LessonCard(new(unit, game.Now.FirstWish(unit))).Goal!.Carried;
        LearnsView Of(Id<Unit> unit) => game.Now.TeachingView().People.First(person => person.Unit == unit).Learns!;
    }

    [Fact]
    public void ItIsOfferedAsFarAsTheirStarsCarryItEasilyAndGoesFurtherIfAsked()
    {
        TestGame game = New(Hall);
        game.JoinsPlain(Standing.Merc, "melee", 20);
        Id<Unit> bob = game.JoinsPlain(Standing.Merc, "melee", 8);
        game.HasOnly(bob, ("melee", 2, 8));
        int easily = game.Now.CapOf(Stars(2));
        LessonCardView card = game.Now.LessonCard(new(bob, game.Now.FirstWish(bob)));
        Assert.Equal((easily, 20, easily), (card.Goal!.Goal, card.Goal.Most, game.Now.TeachingView().People.First(person => person.Unit == bob).Learns!.Skills[0].UpTo));
        Assert.NotNull(card.Weeks);
        // The last levels take longer than the game looks ahead.
        LessonCardView all = game.Now.LessonCard(new(bob, new LessonWish.Learn(Melee, 20)));
        Assert.Equal((20, null), (all.Goal!.Goal, all.Weeks));
        Assert.NotNull(all.Start);
        // Past that, level by level.
        game.HasOnly(bob, ("melee", 2, easily));
        Assert.Equal(easily + 1, game.Now.LessonCard(new(bob, game.Now.FirstWish(bob))).Goal!.Goal);
    }

    [Fact]
    public void ALessonIsChosenAndOnePressBeginsIt()
    {
        TestGame game = New(Hall);
        Id<Unit> far = game.JoinsPlain(Standing.Merc, "melee", 9), near = game.JoinsPlain(Standing.Merc, "melee", 5), bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        game.Must(new GiveJob(far, Laborer));
        LessonCardView card = game.Now.LessonCard(new(bob, game.Now.FirstWish(bob)));
        Assert.Equal(((3, 9, 9), far), ((card.Goal!.Own, card.Goal.Goal, card.Goal.Most), card.Teacher!.Who.Unit));
        Assert.Equal([(far, null), (near, 5)], card.Teachers.Select(one => (one.Who.Unit, one.UpTo)));
        Assert.Equal((far, Laborer.Building), (Assert.Single(card.LeftWork).Who.Unit, card.LeftWork[0].Building));

        // Less is enough: now the one who has no job will do.
        LessonCardView less = game.Now.LessonCard(new(bob, new LessonWish.Learn(Melee, 5)));
        Assert.Equal((5, true, true), (less.Goal!.Goal, less.Goal.CanBeLess, less.Goal.CanBeMore));
        Assert.All(less.Teachers, one => Assert.Null(one.UpTo));
        Assert.Equal(near, game.Now.LessonCard(new(bob, new LessonWish.Learn(Melee, 5), near)).Teacher!.Who.Unit);

        game.Must(card.Start!);
        LessonCardView runs = game.Now.LessonCard(new(bob, game.Now.FirstWish(bob)));
        Assert.Equal((null, far, 9, card.Weeks), (runs.Start, runs.Running!.Teacher.Unit, runs.Goal!.Goal, runs.Running.Weeks));
        Assert.Equal(runs.Running, game.Now.TeachingView().Schools.First(school => school.Building == Hall).Places[0]);
        Assert.Equal([far, near], runs.Teachers.Select(one => one.Who.Unit));
        // Pressed once more, each button does what it says.
        game.Must(new ChangeTarget(runs.Running.Lesson, 4));
        Assert.Equal(4, game.Now.LessonCard(new(bob, game.Now.FirstWish(bob))).Goal!.Goal);
    }

    [Fact]
    public void WithBothPlacesTakenOneOfThemMakesRoom()
    {
        TestGame game = New(Hall);
        Id<Unit>[] teachers = [.. Enumerable.Range(0, 3).Select(_ => game.JoinsPlain(Standing.Merc, "melee", 8))], pupils = [.. Enumerable.Range(0, 3).Select(_ => game.JoinsPlain(Standing.Merc, "melee", 3))];
        for (int one = 0; one < 2; one++) game.Must(new Teach(pupils[one], Melee, teachers[one], 8));
        LessonCardView card = game.Now.LessonCard(new(pupils[2], game.Now.FirstWish(pupils[2])));
        Assert.Equal((null, null), (card.Start, card.WhyNot));
        Assert.Equal([pupils[0], pupils[1]], card.Instead.Select(one => one.Lesson.Pupil.Unit));
        game.Must(card.Instead[1].Does);
        Assert.Equal((null, teachers[2]), (game.Now.LessonOf(pupils[1]), game.Now.LessonOf(pupils[2])!.Teacher));
    }

    [Fact]
    public void WhoTeachesAlreadyCanOnlyLeaveThatLesson()
    {
        TestGame game = New(Hall);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "melee", 5), bob = game.JoinsPlain(Standing.Merc, "melee", 3);
        game.JoinsPlain(Standing.Merc, "melee", 9);
        game.Must(new Teach(bob, Melee, ann, 5));
        LessonCardView card = game.Now.LessonCard(new(ann, game.Now.FirstWish(ann)));
        Assert.Equal((null, bob), (card.Start, Assert.Single(card.Instead).Lesson.Pupil.Unit));
        game.Must(card.Instead[0].Does);
        Assert.Null(game.Now.LessonOf(bob));
    }

    [Fact]
    public void OfACaptiveItSaysWhatBecomingOneOfUsCosts()
    {
        TestGame game = New(Hall, Yard);
        Id<Unit> captive = game.Joins(Standing.Captive), other = game.Joins(Standing.Captive);
        game.IsOnly(captive, "zealous", "patient");
        LessonCardView nobody = game.Now.LessonCard(new(captive, game.Now.FirstWish(captive)));
        Assert.Equal((new LessonWish.Become(Standing.Merc), "captives/nobody-can", null, null), ((LessonWish.Become)nobody.For, nobody.WhyNot!.Key, nobody.Start, nobody.Recovery));

        Id<Unit> lea = game.JoinsPlain(Standing.Merc, "leadership", 6);
        game.JoinsPlain(Standing.Merc, "leadership", 3);
        LessonCardView card = game.Now.LessonCard(new(captive, game.Now.FirstWish(captive)));
        Aftermath after = game.Now.AftermathFor(captive, Standing.Merc, lea);
        Assert.Equal((after.Weeks, after.WorkLost, after.MoodLost, lea), (card.Recovery!.Weeks, card.Recovery.WorkLost, card.Recovery.SpiritsLost, card.Teacher!.Who.Unit));
        Assert.Contains(card.Recovery.Traits, one => one is { Part: RecoveryPart.Weeks, Trait.Key: "zealous" } && one.By == Share.Percent(25));
        Assert.Contains(card.Recovery.Traits, one => one is { Part: RecoveryPart.Work, Trait.Key: "patient" } && one.By == Share.Percent(-25));
        Assert.Equal((1, null), (card.Weeks, card.Goal));
        game.Must(card.Start!);

        // One at a time in each: the next one takes the place, and with it the bed.
        for (int bed = game.Now.FreeBeds(Standing.Merc); bed > 0; bed--) game.JoinsPlain(Standing.Merc, "lore", 1);
        LessonCardView next = game.Now.LessonCard(new(other, game.Now.FirstWish(other)));
        Assert.Equal((null, captive), (next.Start, Assert.Single(next.Instead).Lesson.Pupil.Unit));
        game.Must(next.Instead[0].Does);
        game.Must(new StopLesson(game.Now.LessonOf(other)!.Id));
        game.JoinsPlain(Standing.Merc, "lore", 1);
        Assert.Equal("captives/no-bed", game.Now.LessonCard(new(other, game.Now.FirstWish(other))).WhyNot!.Key);
        Assert.NotEmpty(game.Now.LessonCard(new(other, game.Now.FirstWish(other))).Teachers);
    }

    /// <summary>The whole company at once, as the screen opens; and nobody is offered a button that is refused.</summary>
    [Fact]
    public void InAFullFortEveryCardHolds()
    {
        TestGame game = FullFort.New();
        TeachingView page = game.Now.TeachingView();
        Assert.NotEmpty(page.People);
        foreach (PersonView person in page.People)
        {
            LessonCardView card = game.Now.LessonCard(new(person.Unit, game.Now.FirstWish(person.Unit)));
            Assert.True(card.Running is not null || card.Start is not null || card.Instead.Count > 0 || card.WhyNot is not null, $"{person.Name}: no button and no reason");
            foreach (Command does in card.Instead.Select(one => one.Does).Append(card.Start).OfType<Command>()) Assert.Null(game.Now.If(does, _ => true).Refused);
        }
    }
}
