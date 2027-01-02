using Misfits.Captives;
using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class PeopleTests
{
    [Fact]
    public void ShowsWhereSomebodyWorksOrThatTheyDont()
    {
        TestGame game = New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "cooking", 7);
        PersonView idle = game.Now.PersonView(ann);
        Assert.Equal((null, true, 7), (idle.Place, idle.IsIdle, idle.Level));
        game.Must(new GiveJob(ann, Laborer));
        PersonView works = game.Now.PersonView(ann);
        Assert.Equal((WorkYard, false), (works.Place!.Value, works.IsIdle));
    }

    [Fact]
    public void TheMainSkillStandsFirst()
    {
        TestGame game = New();
        Id<Unit> ann = game.JoinsWith(Standing.Merc, ("cooking", 1), ("smithing", 3), ("alchemy", 2));
        Assert.Equal(["cooking", "smithing", "alchemy"], game.Now.PersonView(ann).Skills.Take(3).Select(skill => skill.Skill.Name));
    }

    [Fact]
    public void AWoundTakesFromWhatTheyWereBornWith()
    {
        TestGame game = New();
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "cooking", 7);
        Assert.All(game.Now.PersonView(ann).Attributes, attribute => Assert.Equal(Amount.Zero, attribute.Bonus));
        game.Hurt(ann, 1);
        PersonView hurt = game.Now.PersonView(ann);
        Assert.True(hurt.IsHurt);
        Assert.Single(hurt.Attributes, attribute => attribute.Bonus < Amount.Zero);
    }

    [Theory]
    [InlineData(DutyKind.OnQuest, 3, StampKind.OnQuest, 3)]
    [InlineData(DutyKind.InLesson, null, StampKind.Busy, null)]
    [InlineData(DutyKind.OnLoan, 1, StampKind.OnLoan, 1)]
    public void AStampSaysWhoIsntToBeHadAndForHowLong(DutyKind kind, int? weeks, StampKind stamp, int? shown)
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc);
        game.Do(change => change.SetDuty(ann, new(kind, weeks is { } many ? Calendar.Dates.Week(change.Now) + many - 1 : null)));
        StampView shows = game.Now.PersonView(ann).Stamp!;
        Assert.Equal((stamp, shown), (shows.Kind, shows.Weeks));
    }

    /// <summary>They go as the week ends, and until then the sale can be called off.</summary>
    [Fact]
    public void WhoIsPromisedToTheMarketIsStampedSold()
    {
        TestGame game = New(Prison, new("captive-market"));
        Id<Unit> ann = game.Joins(Standing.Captive, "melee");
        game.Do(change => change.MoveObedience(ann, change.Now.ObedienceNeeded(ann)));
        game.Must(new SellCaptive(ann));
        Assert.Equal(StampKind.Sold, game.Now.PersonView(ann).Stamp?.Kind);
        game.Must(new KeepCaptive(ann));
        Assert.Null(game.Now.PersonView(ann).Stamp);
    }

    [Fact]
    public void WhoIsOnlyPlannedForAQuestHasNoStampYet()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc);
        game.Do(change => change.SetDuty(ann, new(DutyKind.Planned)));
        Assert.Null(game.Now.PersonView(ann).Stamp);
        game.Do(change => change.SetDuty(ann, new(DutyKind.Planned) { IsSquadFull = true }));
        Assert.Equal(StampKind.OnQuest, game.Now.PersonView(ann).Stamp!.Kind);
    }

    [Fact]
    public void ACaptiveHasAPriceAndObedienceInPlaceOfSpirits()
    {
        TestGame game = New();
        Id<Unit> cid = game.Joins(Standing.Captive);
        PersonView captive = game.Now.PersonView(cid);
        Assert.Null(captive.Spirits);
        Assert.Equal((Share.None, false, game.Now.PriceOf(cid)), (captive.Captive!.Obedience, captive.Captive.IsTrained, captive.Captive.Price));
        game.Do(change => change.MoveObedience(cid, new(change.Now.ObedienceNeeded(cid).Hundredths / 2)));
        Assert.Equal(Share.Percent(50), game.Now.PersonView(cid).Captive!.Obedience);
    }

    [Fact]
    public void TheCompanyAndItsCaptivesAreListsApart()
    {
        TestGame game = New();
        Id<Unit> cid = game.Joins(Standing.Captive), tom = game.Joins(Standing.Thrall), ann = game.Joins(Standing.Merc);
        game.NextWeek();
        Id<Unit> dag = game.Joins(Standing.Captive);
        Assert.Equal([ann, tom], game.Now.Roster().Select(person => person.Unit));
        Assert.Equal([dag, cid], game.Now.CaptiveList().Select(person => person.Unit));
    }

    [Fact]
    public void AFullFortHasEverybodyInIt()
    {
        Seq<PersonView> roster = FullFort.New().Now.Roster();
        Assert.Equal(FullFort.Mercs + FullFort.Thralls, roster.Count);
        Assert.Contains(roster, person => person.IsOnVacation);
        Assert.Contains(roster, person => person.Relic is not null);
        Assert.All(roster, person => Assert.NotNull(person.Spirits));
    }
}
