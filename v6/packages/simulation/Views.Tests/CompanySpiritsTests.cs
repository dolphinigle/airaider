using Misfits.Core;
using Misfits.Needs;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class CompanySpiritsTests
{
    [Fact]
    public void MoraleShowsEveryNeedAndWhoIsHeldBackFirst()
    {
        TestGame game = New();
        game.JoinsPlain(Standing.Merc, "cooking", 1);
        Id<Unit> high = game.JoinsPlain(Standing.Merc, "melee", 12);
        game.NextWeek();
        SpiritsView bar = game.Now.FortPageView(null).Bar.Morale!;
        CompanySpiritsView view = game.Now.CompanySpirits(Standing.Merc, bar)!;
        Assert.Equal((bar.Now, bar.Now + bar.Change, null), (view.Now, view.After, view.Hold));
        Assert.Equal(game.Now.NeedsOf(Standing.Merc).Select(need => game.Now.BuildingFor(need.Key)), view.Needs.Select(row => row.Building));
        Assert.All(view.Needs, row => Assert.Equal(game.Now.IsServed(game.Now.NeedsOf(Standing.Merc).First(need => game.Now.BuildingFor(need.Key) == row.Building).Key), row.Page is not null));
        Assert.Equal(high, view.People[0].Who.Unit);
        Assert.True(view.People[0].IsHeld);
        Assert.Equal(view.People.Select(one => one.IsHeld).OrderDescending(), view.People.Select(one => one.IsHeld));
        Assert.Null(game.Now.CompanySpirits(Standing.Thrall, null));
    }

    [Fact]
    public void TerrorShowsControlByItsBuildings()
    {
        TestGame game = New(Prison, Torture);
        game.JoinsPlain(Standing.Thrall, "nature", 5);
        game.NextWeek();
        CompanyHoldView hold = game.Now.CompanySpirits(Standing.Thrall, game.Now.FortPageView(null).Bar.Terror)!.Hold!;
        Assert.Equal((game.Now.Control(), game.Now.Defiance(), game.Now.ControlShare()), (hold.Control, hold.Defiance, hold.Share));
        Assert.Contains(hold.Parts, part => part.Building == Torture && part.Tier is not null);
        Assert.All(hold.Parts.Where(part => part.Tier is null), part => Assert.Equal(Amount.Zero, part.Gives));
    }
}
