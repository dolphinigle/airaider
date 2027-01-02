using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Prestige.Tests.Earning;

namespace Misfits.Prestige.Tests;

public sealed class CountingTests
{
    [Fact]
    public void TheGateGivesItsOwnAndOneLibrarianTwentyMore()
    {
        TestGame game = Company.New(Library);
        Assert.Equal(Amount.Of(10), game.Now.Held(Holdings.Prestige)); // from the day it stands
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "lore", 3), Librarian));
        Assert.Equal(Amount.Of(10), game.Now.Held(Holdings.Prestige)); // what is earned comes with the week
        Seq<Fact> told = game.Works();
        Assert.Equal(new PrestigeCounted(Amount.Of(30), Amount.Of(10), Amount.Zero, [new(Gate, Amount.Of(10)), new(Library, Amount.Of(20))]), Assert.Single(told.OfType<PrestigeCounted>()));
        Assert.Equal(Amount.Of(30), game.Now.Held(Holdings.Prestige));
        game.Works(); // it is counted anew, never saved up
        Assert.Equal(Amount.Of(30), game.Now.Held(Holdings.Prestige));
    }

    [Theory]
    [InlineData(1, 10)]
    [InlineData(2, 20)]
    [InlineData(3, 30)]
    [InlineData(4, 40)]
    public void AHigherGateGivesMoreAtOnce(int tier, int prestige) => Assert.Equal(Amount.Of(prestige), After(tier).Now.Held(Holdings.Prestige));

    private static TestGame After(int tier)
    {
        TestGame game = Company.New();
        game.Do(change => change.SetHeld(Holdings.Gold, Amount.Of(1_000_000)));
        foreach (Good good in game.Now.Defs<Good>()) game.Hold((good.Key.Name, 1_000_000));
        // Each tier waits for its step of the ladder (D-1103 point 4702).
        Assert.Equal("prestige/opens-at", game.Refused(new RaiseTier(Gate)));
        game.Do(change => change.MayBeRaised(Gate));
        while (game.Now.Standing(Gate)!.Tier < tier) game.Must(new RaiseTier(Gate));
        return game;
    }

    [Fact]
    public void WhoIsOnAQuestEarnsNothingAndCostsNoRung()
    {
        TestGame game = Company.New(Library, Company.Colosseum);
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "melee", 3), Fighter));
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "lore", 3), Librarian));
        game.Works();
        Assert.Equal(Amount.Of(50), game.Now.Held(Holdings.Prestige));
        Amount limit = game.Now.ManpowerLimit().Total;
        game.Do(change => change.SetDuty(change.Now.Sitting(Librarian)[0], new(DutyKind.OnQuest, change.Now.Week())));
        game.Works();
        Assert.Equal((Amount.Of(30), Amount.Of(50)), (game.Now.Held(Holdings.Prestige), game.Now.Of(PrestigeState.Renown.Part).AtHome));
        Assert.Equal((Amount.Of(8), Amount.Of(8)), (limit, game.Now.ManpowerLimit().Total));
        Assert.Equal(3, game.Now.GraceLeft());
    }

    [Fact]
    public void TooLittleOfItTakesFromMoraleAndTerrorWhatIsntCovered()
    {
        TestGame game = Company.New(Library);
        Id<Unit> merc = game.JoinsPlain(Standing.Merc, "survival", 1), thrall = game.JoinsPlain(Standing.Thrall, "survival", 1);
        game.Uses(100);
        game.HasNoGraceLeft();
        Seq<Fact> told = game.Earns(80);
        Assert.Equal(new PrestigeShort(Amount.Of(20), Share.Percent(80), OnGrace: false, GraceLeft: 0), Assert.Single(told.OfType<PrestigeShort>()));
        Assert.Equal((Amount.Of(40), Amount.Of(24), Amount.Of(-10)), (Morale(50), Terror(30), Terror(-10)));

        Amount Morale(int points) => game.Now.Raise(Needs.NeedsModule.Morale, merc, Amount.Of(points)).Total;
        Amount Terror(int points) => game.Now.Raise(Needs.NeedsModule.Terror, thrall, Amount.Of(points)).Total;
    }

    [Fact]
    public void ThreeWeeksOfGraceCostNothing()
    {
        TestGame game = Company.New(Library);
        game.Uses(100);
        foreach (int left in new[] { 2, 1, 0 }) Assert.Equal(new PrestigeShort(Amount.Of(20), Share.All, OnGrace: true, left), Assert.Single(game.Earns(80).OfType<PrestigeShort>()));
        Assert.Equal(new PrestigeShort(Amount.Of(20), Share.Percent(80), OnGrace: false, 0), Assert.Single(game.Earns(80).OfType<PrestigeShort>()));
        Assert.Empty(game.Earns(100).OfType<PrestigeShort>());
        Assert.Equal((Share.All, 0), (game.Now.Of(PrestigeState.Renown.Part).Covered, game.Now.GraceLeft())); // enough again, and none of it came back
    }

    [Fact]
    public void AWeekOfGraceComesBackEveryTwelveWeeksAndHelpsAtOnce()
    {
        TestGame game = Company.New(Library);
        Assert.Null(game.Now.GraceBackIn());
        game.Uses(100);
        game.HasNoGraceLeft();
        while (game.Now.Week() < 11) game.NextWeek();
        Assert.Equal(1, game.Now.GraceBackIn());
        Assert.False(Assert.Single(game.Earns(80).OfType<PrestigeShort>()).OnGrace);
        game.NextWeek();
        Assert.Equal(new PrestigeShort(Amount.Of(20), Share.All, OnGrace: true, GraceLeft: 0), Assert.Single(game.Earns(80).OfType<PrestigeShort>()));
        while (game.Now.Week() < 24) game.NextWeek();
        game.Earns(100);
        Assert.Equal(1, game.Now.GraceLeft());
    }
}
