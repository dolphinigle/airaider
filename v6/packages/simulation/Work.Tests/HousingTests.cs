using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Work.Tests;

public sealed class HousingTests
{
    [Fact]
    public void ADormitoryHasFourBeds()
    {
        TestGame game = New();
        for (int free = 3; free >= 0; free--)
        {
            game.Joins(Standing.Merc);
            Assert.Equal(free, game.Now.FreeBeds(Standing.Merc));
        }
        Assert.Equal(4, game.Now.FreeBeds(Standing.Thrall));
        game.Joins(Standing.Captive);
        Assert.Equal(4, game.Now.FreeBeds(Standing.Thrall)); // the pens are another thing
    }

    [Fact]
    public void AChildWhoComesHomeTakesTheNextFreeBed()
    {
        TestGame game = New();
        Id<Unit>[] mercs = [.. Enumerable.Range(0, 4).Select(_ => game.Joins(Standing.Merc))];
        game.NextWeek();
        Id<Unit> child = game.Joins(Standing.Merc), second = game.Joins(Standing.Merc);
        Assert.Equal(([child, second], 0), (game.Now.WithoutBed(Standing.Merc), game.Now.FreeBeds(Standing.Merc)));
        game.Do(change => change.Leave(mercs[1], Departure.Dismissed));
        Assert.Equal([second], game.Now.WithoutBed(Standing.Merc));
        game.Do(change => change.Build(Dormitory));
        Assert.Equal((0, 3), (game.Now.WithoutBed(Standing.Merc).Count, game.Now.FreeBeds(Standing.Merc)));
    }

    [Fact]
    public void ABedCanBeHeld()
    {
        TestGame game = New();
        Id<Unit> captive = game.Joins(Standing.Captive), other = game.Joins(Standing.Captive);
        game.Do(change => change.HoldBed(captive, Standing.Merc));
        for (int merc = 0; merc < 3; merc++) game.Joins(Standing.Merc);
        Assert.Equal(0, game.Now.FreeBeds(Standing.Merc));
        Assert.Throws<InvalidOperationException>(() => game.Do(change => change.HoldBed(other, Standing.Merc)));
        game.Do(change => change.ChangeStanding(captive, Standing.Merc));
        Assert.Equal((0, 0), (game.Now.FreeBeds(Standing.Merc), game.Now.WithoutBed(Standing.Merc).Count));

        game.Do(change => change.HoldBed(other, Standing.Thrall));
        Assert.Equal(3, game.Now.FreeBeds(Standing.Thrall));
        game.Do(change => change.GiveUpBed(other));
        Assert.Equal(4, game.Now.FreeBeds(Standing.Thrall));
    }

    [Fact]
    public void WhoeverComesBackFromRetirementFindsTheirs()
    {
        TestGame game = New();
        Id<Unit> ann = game.Joins(Standing.Merc);
        game.Do(change => change.SetLeaving(ann, Departure.Retired));
        game.Do(UnitsModule.LeaversGo);
        Assert.Equal(4, game.Now.FreeBeds(Standing.Merc));
        game.Do(change => change.HoldBed(ann, Standing.Merc));
        for (int merc = 0; merc < 4; merc++) game.Joins(Standing.Merc); // the last has none
        game.Do(change => change.Return(ann));
        Assert.Single(game.Now.WithoutBed(Standing.Merc));
        Assert.DoesNotContain(ann, game.Now.WithoutBed(Standing.Merc));
    }

    [Fact]
    public void AThrallWhoIsACaptiveAgainLeavesTheCell()
    {
        TestGame game = New();
        Id<Unit> thrall = game.Joins(Standing.Thrall);
        Assert.Equal(3, game.Now.FreeBeds(Standing.Thrall));
        game.Do(change => change.ChangeStanding(thrall, Standing.Captive));
        Assert.Equal(4, game.Now.FreeBeds(Standing.Thrall));
    }

    [Fact]
    public void APrisonGoesOnlyWhenItsCellsAreFree()
    {
        TestGame game = New();
        game.Do(change => change.Build(Prison));
        Id<Unit>[] thralls = [.. Enumerable.Range(0, 5).Select(_ => game.Joins(Standing.Thrall))];
        Demolish second = new(game.Now.RoomsOf(Prison)[1]);
        Assert.Equal((3, "work/beds-in-use"), (game.Now.FreeBeds(Standing.Thrall), game.Refused(second)));
        game.Do(change => change.Leave(thralls[0], Departure.Sold));
        game.Must(second);
        Assert.Equal((0, 0), (game.Now.FreeBeds(Standing.Thrall), game.Now.WithoutBed(Standing.Thrall).Count));
    }
}
