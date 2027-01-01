using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Finds.Tests;

/// <summary>Opening, and those who then wait: Finds.md rules 21 to 27.</summary>
public sealed class WhoStaysTests
{
    private readonly TestGame _game = Company.New();

    [Fact]
    public void AtMostFiveAtOnceAndEachOnce()
    {
        Id<Find>[] finds = [.. _game.Come(6, new(FindKind.Relic, Star.Of(2))).Select(find => find.Id)];
        Assert.Equal("finds/too-many", _game.Refused(new OpenFinds([.. finds])));
        Assert.Equal("finds/none-picked", _game.Refused(new OpenFinds([])));
        Assert.Equal("finds/not-there", _game.Refused(new OpenFinds([finds[0], finds[0]])));
        _game.Must(new OpenFinds([.. finds[..5]]));
        Assert.Equal(finds[5], _game.Now.Unopened().Single().Id);
        Assert.Equal("finds/not-there", _game.Refused(new OpenFinds([finds[0]])));
    }

    [Fact]
    public void TheGreatestIsShownLast()
    {
        Id<Find>[] finds = [.. new[] { 5, 2, 4 }.Select(star => _game.Comes(new(FindKind.Relic, Star.Of(star))).Id)];
        Seq<Fact> told = _game.Must(new OpenFinds([.. finds]));
        Assert.Equal([2, 4, 5], told.OfType<Opened>().Single().Finds.Select(find => find.Star.Whole));
        Assert.Equal([4, 5], told.OfType<RareFound>().Select(found => found.Star.Whole));
        Assert.Equal(3, Relics.Wearing.Relics(_game.Now).Count);
    }

    [Fact]
    public void WhatWasInAChestIsOursOrLiesThere()
    {
        Find chest = _game.Come(40, new(FindKind.Chest, Star.Of(4)) { Level = 12 }).First(one => _game.Now.Of(FindState.Unopened.Table).Values.Any(find => find.Within == one.Id));
        int lay = _game.Now.Unopened().Count;
        ChestOpened opened = _game.Must(new OpenFinds([chest.Id])).OfType<ChestOpened>().Single();
        Assert.Equal(chest.Inside, opened.Ours);
        Assert.NotEmpty(opened.Covered);
        Assert.Equal(lay - 1 + opened.Covered.Count, _game.Now.Unopened().Count);
        Assert.Null(_game.Refused(new OpenFinds([opened.Covered[0]])));
    }

    [Fact]
    public void ARecruitWaitsThreeWeeks()
    {
        Id<Unit> unit = _game.Seen(FindKind.Recruit);
        WeekPasses();
        WeekPasses();
        Assert.Equal(1, _game.Now.WaitingOf(unit)!.WeeksLeft);
        Assert.Contains(new UnitTiredOfWaiting(unit), WeekPasses());
        Assert.Equal((null, Standing.Gone, Departure.TiredOfWaiting), (_game.Now.WaitingOf(unit), _game.Now.Unit(unit).Standing, _game.Now.Unit(unit).LeftBy));
    }

    [Fact]
    public void WhoeverIsTurnedAwayGoesWhenTheWeekEnds()
    {
        Id<Unit> one = _game.Seen(FindKind.Recruit), other = _game.Seen(FindKind.Captive);
        _game.Must(new TurnAway([one, other]));
        Assert.Equal("finds/doesnt-wait", _game.Refused(new TurnAway([one])));
        _game.Must(new UndoTurnAway([other]));
        Assert.Equal("finds/doesnt-wait", _game.Refused(new UndoTurnAway([other])));
        Assert.Equal([new UnitTurnedAway(one)], WeekPasses().OfType<UnitTurnedAway>());
        Assert.NotNull(_game.Now.WaitingOf(other));
    }

    [Fact]
    public void HiredTheyAreOneOfUs()
    {
        Source from = Looting.Gift with { BroughtBy = [_game.Joins(Standing.Merc)] };
        Id<Unit> unit = _game.Seen(FindKind.Recruit, from: from);
        Assert.Equal("finds/doesnt-wait", _game.Refused(new Capture(unit)));
        _game.Must(new TurnAway([unit])); // changing one's mind is free
        Seq<Fact> told = _game.Must(new Hire(unit));
        Assert.Contains(new UnitHired(unit, from), told);
        Assert.Contains(new UnitJoined(unit, Standing.Merc, Arrival.Hired), told);
        Assert.Equal((Standing.Merc, null), (_game.Now.Unit(unit).Standing, _game.Now.WaitingOf(unit)));
        Assert.Empty(WeekPasses());
    }

    [Fact]
    public void WithoutABedNobodyIsHired()
    {
        while (_game.Now.FreeBeds(Standing.Merc) > 0) _game.Joins(Standing.Merc);
        Assert.Equal("finds/no-bed", _game.Refused(new Hire(_game.Seen(FindKind.Recruit))));
    }

    [Fact]
    public void WithoutAPenNobodyIsCaptured()
    {
        Id<Unit> first = _game.Seen(FindKind.Captive);
        _game.Must(new Capture(first));
        Assert.Equal(Standing.Captive, _game.Now.Unit(first).Standing);
        while (Captives.Pens.FreePens(_game.Now) > 0) _game.Joins(Standing.Captive);
        Assert.Equal("finds/no-pen", _game.Refused(new Capture(_game.Seen(FindKind.Captive))));
    }

    [Fact]
    public void WhoeverWaitsCountsForNothing()
    {
        (int here, int beds) = (_game.Now.Here().Count, _game.Now.FreeBeds(Standing.Merc));
        _game.Seen(FindKind.Recruit);
        Assert.Equal((here, beds), (_game.Now.Here().Count, _game.Now.FreeBeds(Standing.Merc)));
    }

    [Fact]
    public void EachCardOffersWhatCanBeDone()
    {
        Id<Unit> recruit = _game.Seen(FindKind.Recruit), captive = _game.Seen(FindKind.Captive);
        Assert.Contains(new Hire(recruit), _game.Now.Choices(recruit).Select(choice => choice.Command));
        Assert.Contains(new Capture(captive), _game.Now.Choices(captive).Select(choice => choice.Command));
    }

    private Seq<Fact> WeekPasses() => _game.Do(FindsModule.WaitingLeave);
}
