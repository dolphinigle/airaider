using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Work.Tests;

public sealed class EffortTests
{
    [Theory]
    [InlineData(1, 1.00)]
    [InlineData(3, 2.00)]
    [InlineData(6, 3.50)]
    [InlineData(21, 11.00)]
    public void EachLevelAddsHalfOfWhatABeginnerDoes(int level, double work)
    {
        TestGame game = New(Farm);
        Assert.Equal(Much(work), game.Now.WorkIn(game.JoinsPlain(Standing.Merc, "nature", level), Farm, new("nature")).Total);
    }

    [Fact]
    public void WhoeverHasntTheSkillDoesAsMuchAsABeginner()
    {
        TestGame game = New(Colosseum);
        Assert.Equal(Much(1), game.Now.WorkIn(game.JoinsPlain(Standing.Merc, "nature", 9), Colosseum, new("melee")).Total);
    }

    [Fact]
    public void ATraitHelpsEverywhereOrInItsBuildingAlone()
    {
        TestGame game = New(Farm, new("mine"));
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "nature", 3, "diligent");
        Assert.Equal(Much(2.2), game.Now.WorkIn(ann, Farm, new("nature")).Total);
        Assert.Equal(Much(1.2), game.Now.WorkIn(ann, new("mine"), new("mining")).Total);
    }

    [Fact]
    public void TheBestForAJobStandsFirst()
    {
        TestGame game = New(Kitchen);
        Id<Unit> ann = game.JoinsPlain(Standing.Merc, "cooking", 2), bob = game.JoinsPlain(Standing.Thrall, "cooking", 7), cid = game.JoinsPlain(Standing.Merc, "nature", 9);
        Assert.Equal([new Candidate(bob, Much(4)), new(ann, Much(1.5))], game.Now.Candidates(Cook));
        game.Must(new GiveJob(bob, Cook));
        Assert.Equal(ann, Assert.Single(game.Now.Candidates(Cook)).Unit);
        Assert.Contains(cid, game.Now.Candidates(Laborer).Select(one => one.Unit));
    }

    [Fact]
    public void EachWorkerIsAReasonForTheWorkOfAll()
    {
        TestGame game = With(Kitchen, 1, new Key<Fort.UpgradeKind>("kitchen/seat-cook"));
        game.Works(Cook, 1);
        game.Works(Cook, 6);
        Assert.Equal((Much(4.5), 2), (game.Now.StaffWork(Kitchen).Total, game.Now.StaffWork(Kitchen).Why.Count));
    }
}
