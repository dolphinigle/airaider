using Misfits.Core;
using Misfits.Relations;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Events.Tests;

/// <summary>Weddings and children: their stories are found by who they are, and what they tell happens with them.</summary>
public sealed class FamilyTests
{
    /// <summary>People live together for years. Whatever befalls their families is told as it is.</summary>
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void WhatBefallsAFamilyIsToldAsItIs(bool isOfYou)
    {
        TestGame game = Company.New().HasReadAll();
        Gender[] genders = [Gender.Man, Gender.Woman];
        Id<Unit>[] people = [.. Enumerable.Range(0, isOfYou ? 2 : 10).Select(number => game.ComesAs(genders[number % 2]))];
        if (isOfYou)
        {
            game.Becomes(people[0], who => who with { IsAvatar = true });
            game.Do(change => change.Marry(people[0], people[1]));
        }
        Dictionary<FamilyStep, int> seen = [];
        for (int week = 0; week < 1_200; week++)
        {
            Dictionary<Id<Unit>, Unit> before = game.Now.Company().ToDictionary(unit => unit, game.Now.Unit);
            game.LiveAWeek();
            foreach (NewsStory story in game.NextPaper().Where(story => game.Now.Def(story.Event).Family is not null))
            {
                Event row = game.Now.Def(story.Event);
                seen[row.Family!.Step] = seen.GetValueOrDefault(row.Family.Step) + 1;
                Story told = row.Stories[story.Story - 1];
                IsSo(told.A, told.Fits!.A, story.A);
                IsSo(told.B, told.Fits.B, story.B);
                if (told.C is { } child) Assert.Equal((child, told.Fits.Child ?? PeopleOf(story.C!.Value)), (game.Now.GenderOf(story.C!.Value), PeopleOf(story.C.Value)));
                Assert.Null(told.Off);
                Assert.Equal(row.Family.Step == FamilyStep.OwnBirth, isOfYou && row.Family.Step is FamilyStep.OwnBirth or FamilyStep.Birth);
                Assert.NotEmpty(story.Did);
                if (row.Family.Step == FamilyStep.Wedding) Assert.Equal(RomanceStage.Married, game.Now.PairAt(story.A!.Value, story.B!.Value).Romance!.Stage);
                if (row.Family.Step is FamilyStep.Birth or FamilyStep.OwnBirth) Assert.NotNull(story.C);
            }

            void IsSo(Gender? gender, Key<People>? of, Id<Unit>? who)
            {
                Assert.Equal(gender is null, who is null);
                if (who is { } unit) Assert.Equal((gender, of ?? before[unit].People), (before[unit].Gender, before[unit].People));
            }
        }
        FamilyStep[] steps = isOfYou ? [FamilyStep.Expecting, FamilyStep.OwnBirth, FamilyStep.Birthday, FamilyStep.Return] : [FamilyStep.Wedding, FamilyStep.Expecting, FamilyStep.Birth, FamilyStep.Birthday, FamilyStep.Return];
        Assert.True(steps.All(seen.ContainsKey), $"only {string.Join(", ", seen)}");
        Assert.Empty(game.Now.Queue());

        Key<People> PeopleOf(Id<Person> person) => game.Now.Person(person) is { Unit: { } unit } ? game.Now.Unit(unit).People : game.Now.Person(person).Outside!.People;
    }

    /// <summary>So it is of two men until their stories are written: folder 2 writes them.</summary>
    [Fact]
    public void WithoutAStoryItHappensAllTheSame()
    {
        TestGame game = Company.New().HasReadAll();
        Id<Unit> you = game.ComesAs(Gender.Man), yours = game.ComesAs(Gender.Man);
        game.Becomes(you, who => who with { IsAvatar = true });
        game.Do(change => change.Marry(you, yours));
        for (int week = 0; week < 300 && game.Now.Company().Count < 3; week++)
        {
            game.LiveAWeek();
            game.NextPaper();
        }
        Id<Unit> son = Assert.Single(game.Now.Company(), unit => unit != you && unit != yours);
        Assert.Equal((Gender.Man, 2), (game.Now.Unit(son).Gender, game.Now.RelativesOf(son).Count));
    }
}
