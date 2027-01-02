using Misfits.Core;
using Misfits.Epithets;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Views.Tests;

public sealed class EpithetsOfOneTests
{
    [Fact]
    public void OneIsChosenAndTheNewestComesBack()
    {
        TestGame game = FullFort.New();
        Id<Unit> who = game.Now.Mercs()[0];
        foreach (Epithet epithet in game.Now.Defs<Epithet>().Take(3)) game.IsCalled(who, epithet.Key, $"{epithet.Key}");
        EpithetsView before = game.Now.EpithetsView(who);
        Assert.Null(before.Newest);
        Assert.Equal([before.All[0]], before.All.Where(one => one.IsShown));

        game.Must(before.All[^1].Shows!);
        EpithetsView chosen = game.Now.EpithetsView(who);
        Assert.Equal((before.All[^1].Epithet, null), (Assert.Single(chosen.All, one => one.IsShown).Epithet, chosen.All[^1].Shows));
        Assert.Equal(new OwnEpithet(who, before.All[^1].Epithet.Key), game.Now.PersonPage(who).Epithet);

        game.Must(chosen.Newest!);
        Assert.Equal(before, game.Now.EpithetsView(who));
    }
}
