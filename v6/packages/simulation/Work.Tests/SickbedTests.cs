using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Work.Tests;

public sealed class SickbedTests
{
    private static readonly Key<BuildingKind> Infirmary = new("infirmary");
    private static readonly Seat Bed = new(Infirmary, "patient");

    [Fact]
    public void ASickbedIsForTheHurt()
    {
        TestGame game = New(Infirmary);
        Id<Unit> ann = game.Joins(Standing.Merc), thrall = game.Joins(Standing.Thrall);
        Assert.Equal("work/not-hurt", game.Refused(new GiveJob(ann, Bed)));
        game.Hurt(ann, 1);
        game.Hurt(thrall, 1);
        game.Must(new GiveJob(ann, Laborer)); // one wound keeps nobody from work
        game.Must(new GiveJob(thrall, Bed));
        Assert.Equal((0, Much(1)), (game.Now.Workers(Infirmary).Count, game.Now.ManpowerAtWork())); // lying there is no work
        Assert.Equal([new JobLeft(thrall, Bed)], game.HealAll(thrall).OfType<JobLeft>());
        Assert.Empty(game.HealAll(ann).OfType<JobLeft>());
    }

    [Fact]
    public void WhoeverIsHurtTooBadlyLiesDown()
    {
        TestGame game = New(Infirmary);
        Id<Unit> ann = game.Joins(Standing.Merc), bob = game.Joins(Standing.Merc);
        game.Must(new GiveJob(ann, Laborer));
        game.Hurt(ann, 3);
        Assert.Equal(Bed, game.Now.SeatOf(ann));
        Assert.Equal("work/laid-up", game.Refused(new GiveJob(ann, Laborer)));

        game.Must(new GiveJob(bob, Laborer));
        game.Hurt(bob, 3); // the only bed is taken
        Assert.Null(game.Now.SeatOf(bob));
        Assert.Empty(game.Now.WithoutJob()); // there is nothing they could do
        game.Must(new GiveJob(bob, Bed) { InPlaceOf = ann });
        Assert.Equal((Bed, null), (game.Now.SeatOf(bob), game.Now.SeatOf(ann)));
    }
}
