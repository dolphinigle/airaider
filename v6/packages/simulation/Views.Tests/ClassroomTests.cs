using Misfits.Captives;
using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The Obedience Classroom from inside: who learns to obey and when, and the button with the price.</summary>
public sealed class ClassroomTests
{
    private static readonly Key<BuildingKind> Prison = new("prison"), Classroom = new("broker-s-hall"), Market = new("captive-market");

    [Fact]
    public void WhoObeysComesFirstThenTheRowAndLastWhoRests()
    {
        TestGame game = New(Prison, Classroom, Market);
        Id<Unit> ann = game.Joins(Standing.Captive), bob = game.Joins(Standing.Captive), cid = game.Joins(Standing.Captive);
        game.Must(new SetMark(ann, Mark.DontTrain));
        game.Do(change => change.MoveObedience(cid, change.Now.ObedienceNeeded(cid)));
        ClassroomView room = game.Now.ClassroomView();
        Assert.Equal([(cid, null), (bob, 1), (ann, null)], room.Captives.Select(one => (one.Who.Unit, one.Place)));
        Assert.Equal((null, false, true), (room.Captives[0].Rest, room.Captives[1].Rests, room.Captives[2].Rests));
        game.Must(room.Captives[2].First);
        Assert.Equal([cid, ann, bob], game.Now.ClassroomView().Captives.Select(one => one.Who.Unit));
        Assert.Equal(game.Now.AllPens(), room.Pens);
    }

    [Fact]
    public void ThePriceSellsThemAndPressedAgainTheyStay()
    {
        TestGame game = New(Prison, Classroom, Market);
        Id<Unit> ann = game.Joins(Standing.Captive);
        foreach (bool obeys in new[] { false, true })
        {
            if (obeys) game.Do(change => change.MoveObedience(ann, change.Now.ObedienceNeeded(ann)));
            Assert.False(Sale().IsSet);
            Assert.Null(Sale().WhyNot);
            game.Must(Sale().Does);
            Assert.True(Sale().IsSet);
            game.Must(Sale().Does);
            Assert.Equal((false, game.Now.PriceOf(ann)), (Sale().IsSet, Sale().Gold));
        }

        SaleView Sale() => game.Now.SaleOf(ann);
    }

    [Fact]
    public void WithoutAMarketTheButtonSaysSo()
    {
        TestGame game = New(Prison, Classroom);
        Id<Unit> ann = game.Joins(Standing.Captive);
        Assert.Equal("trade/no-captive-market", game.Now.SaleOf(ann).WhyNot?.Key);
    }

    [Fact]
    public void WithoutAHandlerNobodyKnowsWhen()
    {
        TestGame game = New(Prison, Classroom);
        game.Joins(Standing.Captive);
        Assert.Null(Assert.Single(game.Now.ClassroomView().Captives).Weeks);
        game.Must(new GiveJob(game.JoinsPlain(Standing.Merc, "intimidation", 5), new(Classroom, "handler")));
        ObeyingView now = Assert.Single(game.Now.ClassroomView().Captives);
        Assert.True(now.ThisWeek > Amount.Zero && now.Weeks >= 1);
    }
}
