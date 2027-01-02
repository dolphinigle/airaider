using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Work.Tests;

public sealed class ManpowerTests
{
    [Fact]
    public void AMercTakesOneAndAThrallHalf()
    {
        Key<Fort.BuildingKind>[] houses = [Farm, Kitchen, new("pasture"), new("tailor"), new("mine"), new("brewery")];
        TestGame game = New(houses);
        Assert.Equal((Much(5), Much(0)), (game.Now.ManpowerLimit().Total, game.Now.ManpowerAtWork()));
        Id<Unit>[] mercs = [.. new[] { "cooking", "animal-handling", "tailoring", "mining" }.Select(skill => game.Joins(Standing.Merc, skill))];
        Id<Unit>[] thralls = [game.Joins(Standing.Thrall), game.Joins(Standing.Thrall), game.Joins(Standing.Thrall, "roguery")];
        Seat[] seats = [Cook, new(houses[2], "herder"), new(houses[3], "tailor"), new(houses[4], "miner"), Farmer, Laborer, new(houses[5], "brewer")];
        foreach ((Id<Unit> unit, Seat seat) in mercs.Concat(thralls).Zip(seats)) game.Must(new GiveJob(unit, seat));
        Assert.Equal((Much(5.5), Much(0.5)), (game.Now.ManpowerAtWork(), game.Now.OverManpower()));
        game.Must(new TakeOffJob(thralls[0]));
        Assert.Equal((Much(5), Much(0)), (game.Now.ManpowerAtWork(), game.Now.OverManpower()));
        game.Do(change => change.SetDuty(mercs[0], new(DutyKind.OnQuest, Until: 1)));
        Assert.Equal(Much(5), game.Now.ManpowerAtWork()); // counted once
    }

    [Fact]
    public void WhoeverIsSentCounts()
    {
        TestGame game = New(Farm);
        Id<Unit> ann = game.Joins(Standing.Merc), thrall = game.Joins(Standing.Thrall);
        Assert.Equal(Much(0), game.Now.ManpowerAtWork());
        game.Do(change => change.SetDuty(ann, new(DutyKind.Planned)));
        Assert.Equal(Much(1), game.Now.ManpowerAtWork());
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnLoan)));
        Assert.Equal(Much(1), game.Now.ManpowerAtWork());
        game.Must(new GiveJob(thrall, Farmer));
        game.Do(change => change.SetDuty(thrall, new(DutyKind.Escaped))); // nobody could take them off the job
        Assert.Equal(Much(1), game.Now.ManpowerAtWork());
    }

    [Fact]
    public void TheCompanyIsAsBigAsAllOfItIdleOrNot()
    {
        TestGame game = New(Farm);
        Id<Unit> ann = game.Joins(Standing.Merc), thrall = game.Joins(Standing.Thrall);
        game.Joins(Standing.Captive);
        Assert.Equal((Much(1.5), Much(0)), (game.Now.ManpowerOfCompany(), game.Now.ManpowerAtWork()));
        game.Do(change => change.SetDuty(ann, new(DutyKind.OnQuest, Until: 1)));
        Assert.True(game.Now.Holds([new CompanyTakes(Much(1.5))], Cast.Nobody));
        game.Do(change => change.SetDuty(thrall, new(DutyKind.Escaped)));
        Assert.Equal(Much(1), game.Now.ManpowerOfCompany());
        Assert.False(game.Now.Holds([new CompanyTakes(Much(1.5))], Cast.Nobody));
    }

    [Fact]
    public void ALessonAloneTakesNone()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc);
        game.Do(change => change.SetDuty(ann, new(DutyKind.InLesson, Until: 1)));
        Assert.Equal(Much(0), game.Now.ManpowerAtWork());
        Assert.True(game.Now.Holds([new ManpowerAtLeast(Much(5))], Cast.Nobody));
        Assert.False(game.Now.Holds([new ManpowerAtLeast(Much(5.01))], Cast.Nobody));
    }
}
