using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The Embassy's own sheet: the nine factions and the wagons that go to them.</summary>
public sealed class EmbassyTests
{
    private static readonly Key<BuildingKind> Embassy = new("embassy");
    private static readonly Key<Faction> Jarldom = new("northern-jarldom"), Horde = new("orc-horde"), Elves = new("elven-woods");
    private readonly TestGame _game = Company.With(Embassy, 1);

    [Fact]
    public void OnlyTheEmbassyHasIt()
    {
        Assert.Null(Inside(Company.Dormitory).Embassy);
        Assert.Null(Inside(Embassy).Tiles);
        Assert.Equal(9, View().Factions.Count);
    }

    [Fact]
    public void ItSaysWhatTheyCallUsAndWhatComesNext()
    {
        Likes(Jarldom, 96);
        Likes(Horde, -12);
        FactionView friend = Of(Jarldom), foe = Of(Horde);
        Assert.Equal((Called(Jarldom, "favour-80"), Amount.Of(160), true), (friend.Step, friend.Next, friend.IsFriend));
        Assert.Equal((Called(Horde, "hostile"), false), (foe.Step, foe.IsFriend));
        Assert.Equal(new[] { 10, 20, 40, 80, 160, 320, 640, 1_000 }.Select(from => Amount.Of(from)), friend.Steps.Select(step => step.From));
        Assert.Equal([StepBrings.Quests, StepBrings.Somebody, StepBrings.Gift, StepBrings.Somebody, StepBrings.Gift, StepBrings.Somebody, StepBrings.Gift, StepBrings.Building], friend.Steps.Select(step => step.Brings));
        Assert.Equal((4, Amount.Of(80)), (friend.Steps.Count(step => step.IsReached), friend.Steps.Single(step => step.IsNow).From));
        Assert.DoesNotContain(foe.Steps, step => step.IsReached || step.IsNow);
    }

    [Fact]
    public void WhatIsMadeAndWhatFadesIsWhatTheWeekBrings()
    {
        Works();
        Likes(Elves, 100);
        _game.Must(Of(Elves).More!);
        FactionView elves = Of(Elves);
        Assert.True(elves.Made > Amount.Zero && elves.Fades > Amount.Zero);
        Outlook coming = _game.Now.Get(Foreseeing.ThisWeek).Stock.Single(one => one.What == Favour.HoldingOf(Elves));
        Assert.Equal(coming.After - elves.Favour, elves.Change);
    }

    [Fact]
    public void WagonsGoToThemAndComeBack()
    {
        Works();
        int all = View().Wagons.Tiles.Count;
        Assert.Null(Of(Elves).Less);
        for (int wagon = 0; wagon < all; wagon++) _game.Must(Of(Elves).More!);
        Assert.Equal((all, null), (Of(Elves).Wagons, Of(Elves).More));
        // None is empty, but the last one rests: whoever wants one gets that.
        if (View().Wagons.Tiles.Any(tile => tile.State == TileState.Rests)) Assert.NotNull(Of(Horde).More);
        _game.Must(Of(Elves).Less!);
        Assert.Equal(all - 1, Of(Elves).Wagons);
        Assert.Null(View().Wagons.Tiles[^1].Brush);
    }

    [Fact]
    public void AWarStandsWithBothForItsWeeks()
    {
        _game.Between(Jarldom, Horde, new("war"), weeks: 8);
        BetweenView war = Assert.Single(View().Between);
        Assert.Equal((8, Horde, Jarldom), (war.Weeks, war.OtherThan(Jarldom).Key, war.OtherThan(Horde).Key));
        Assert.Equal((war, war, null), (Of(Jarldom).Between, Of(Horde).Between, Of(Elves).Between));
        _game.NextWeek();
        Assert.Equal(7, View().Between[0].Weeks);
    }

    [Fact]
    public void TheSoonestOnTheWayStandsFirst()
    {
        Likes(Jarldom, 170);
        Likes(Elves, 25);
        Assert.Empty(View().OnTheWay);
        _game.Do(FactionsModule.LanesFill);
        Seq<OnTheWayView> coming = View().OnTheWay;
        Assert.Equal(3, coming.Count);
        Assert.Equal(coming.Select(one => one.Weeks).Order(), coming.Select(one => one.Weeks));
        Assert.Equal((5, null), (Of(Elves).WeeksToSomebody, Of(Elves).WeeksToGift));
    }

    [Fact]
    public void TheirEnvoyIsChangedForAPointOfFavour()
    {
        Likes(Jarldom, 0);
        Assert.NotNull(Of(Jarldom).Dismiss.WhyNot);
        Likes(Jarldom, 1);
        (FactionView before, FactionView others) = (Of(Jarldom), Of(Horde));
        Assert.Equal((Amount.Of(1), null), (before.Dismiss.Costs, before.Dismiss.WhyNot));
        _game.Must(before.Dismiss.Does);
        Assert.Equal((Amount.Zero, others.Envoy), (Of(Jarldom).Favour, Of(Horde).Envoy));
        Assert.NotEqual(before.Envoy, Of(Jarldom).Envoy);
    }

    private EmbassyView View() => Inside(Embassy).Embassy!;
    private FactionView Of(Key<Faction> faction) => View().Factions.Single(one => one.Key == faction);
    private InsideView Inside(Key<BuildingKind> building) => _game.Now.InsideView(building, _game.Now.FortPageView(coming: null), coming: null);
    private Line Called(Key<Faction> faction, string step) => _game.Now.NameOf(faction, new Key<FavourStep>(step));
    private void Likes(Key<Faction> faction, int favour) => _game.Hold((Favour.HoldingOf(faction).Name, favour));
    private void Works() => _game.Must(new GiveJob(_game.JoinsPlain(Standing.Merc, "negotiation", 12), new Seat(Embassy, "envoy")));
}
