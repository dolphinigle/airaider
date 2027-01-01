using Misfits.Core;
using Misfits.Relics;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

public sealed class RelicsPageTests
{
    [Fact]
    public void GivenToWhomItSuitsItIsTheirsAndCanBeTakenOff()
    {
        TestGame game = New(new Key<Fort.BuildingKind>("reliquary"));
        game.Joins(Standing.Merc, "cooking");
        game.Joins(Standing.Merc, "melee");
        game.Do(change => change.OpenRelic(change.MakeRelic(change.Dice("test", 1), new Star(8), Amount.Of(5000), Line.Of("kit/name", ("name", "test")))));
        RelicSheetView relic = Assert.Single(game.Now.RelicsPage());
        Assert.NotEmpty(relic.Card.Effects);
        Assert.Null(relic.TakesOff);
        Assert.NotNull(relic.Reroll.WhyNot);

        Seq<WearerView> wearers = game.Now.WearersFor(relic.Card.Relic);
        Assert.Equal(wearers.Select(one => one.Gain).OrderDescending(), wearers.Select(one => one.Gain));
        Assert.All(wearers, one => Assert.False(one.HasIt));
        game.Must(wearers[0].Gives!);
        WearerView now = Assert.Single(game.Now.WearersFor(relic.Card.Relic), one => one.HasIt);
        Assert.Equal((wearers[0].Who.Unit, null), (now.Who.Unit, now.Gives));
        game.Must(Assert.Single(game.Now.RelicsPage()).TakesOff!);
        Assert.Null(Assert.Single(game.Now.RelicsPage()).TakesOff);
    }
}
