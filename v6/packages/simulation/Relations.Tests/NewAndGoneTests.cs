using Misfits.Calendar;
using Misfits.Core;
using Misfits.Needs;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Relations.Tests;

public sealed class NewAndGoneTests
{
    private readonly TestGame _game = Company.New();

    [Theory]
    [InlineData(Departure.Dismissed)]
    [InlineData(Departure.Sold)]
    [InlineData(Departure.Retired)]
    public void WhoGoesIsMissedOrNot(Departure by)
    {
        Id<Unit> goes = _game.Comes(Gender.Man), wife = _game.Comes(Gender.Woman), friend = _game.Comes(Gender.Man), rival = _game.Comes(Gender.Man), sister = _game.Comes(Gender.Woman), other = _game.Comes(Gender.Man);
        _game.IsParentOf(_game.Comes(Gender.Woman), goes, sister);
        _game.Are(goes, wife, _game.Lovers(stage: RomanceStage.Married));
        _game.Are(goes, friend, new() { Status = Status.Friends });
        _game.Are(goes, rival, new() { Status = Status.Rivals });
        _game.Are(friend, wife, new() { Status = Status.Friends });
        _game.Do(change => change.SetLeaving(goes, by));
        _game.Do(UnitsModule.LeaversGo);
        foreach ((Id<Unit> unit, string? feels) in new[] { (wife, "heartbroken"), (friend, "a-friend-is-gone"), (rival, "good-riddance"), (sister, "family-is-gone"), (other, null) })
            Assert.Equal(feels, new[] { "heartbroken", "a-friend-is-gone", "good-riddance", "family-is-gone" }.SingleOrDefault(mood => _game.Feels(unit, mood)));
        Assert.True(_game.Now.HasFriendAmong(friend, [wife]));
        Assert.Null(_game.Now.PartnerOf(wife));
        Assert.Equal(by == Departure.Retired ? 3 : 0, _game.Now.Of(RelationState.Pairs.Table).Count(row => row.Key.Has(goes)));
        _game.MeetAWeek();
        _game.SaveAndLoad();
        _game.MeetAWeek();
    }

    [Fact]
    public void WhoIsSentBackToThePensIsMissedAndWhoComesOutOfThemIsNew()
    {
        Id<Unit> thrall = _game.Comes(Standing.Thrall, Gender.Man), love = _game.Comes(Gender.Woman, "very-handsome", "straight");
        _game.Are(thrall, love, _game.Lovers());
        _game.Do(change => change.ChangeStanding(thrall, Standing.Captive));
        Assert.True(_game.Feels(love, "heartbroken"));
        Assert.Empty(_game.Now.Of(RelationState.Pairs.Table));
        // She is so beautiful that he likes her at once. It is no news.
        Seq<Fact> told = _game.Do(change => change.ChangeStanding(thrall, Standing.Thrall));
        Assert.Equal(Status.Friends, _game.Now.PairAt(thrall, love).Status);
        Assert.Empty(told.OfType<StatusChanged>());
    }

    [Fact]
    public void WhatIsBetweenSomebodyAndARetiredFriendStandsStill()
    {
        (Id<Unit> ann, Id<Unit> bob) = (_game.Comes(Gender.Woman), _game.Comes(Gender.Man));
        WaitUntil(50);
        _game.Are(ann, bob, new() { Status = Status.BestFriends, Romance = new(RomanceStage.Married, 30), Meetings = [new(49, Amount.Of(40), MetAt.Fort)] });
        Amount thought = _game.Now.OpinionOf(ann, bob);
        Retires(bob);
        WaitUntil(60);
        Assert.Equal(thought, _game.Now.OpinionOf(ann, bob));
        Assert.True(_game.Now.IsTaken(ann));
        Retires(ann);
        WaitUntil(90);
        _game.Do(change => change.Return(bob));
        Assert.Equal(50, _game.Now.PairAt(ann, bob).StillSince);
        WaitUntil(100);
        _game.Do(change => change.Return(ann));
        Pair now = _game.Now.PairAt(ann, bob);
        Assert.Equal((null, Status.BestFriends, RomanceStage.Married, 80, 99), (now.StillSince, now.Status, now.Romance!.Stage, now.Romance.Since, now.Meetings[0].Week));
        Assert.Equal((thought, bob), (_game.Now.OpinionOf(ann, bob), _game.Now.PartnerOf(ann)));
    }

    [Fact]
    public void WhoIsCloseIsToldWhoLeftOrCameBack()
    {
        Id<Unit> goes = _game.Comes(Gender.Man), wife = _game.Comes(Gender.Woman), son = _game.Comes(Gender.Man), friend = _game.Comes(Gender.Man);
        _game.Comes(Gender.Man);
        _game.IsParentOf(goes, son);
        _game.Are(goes, wife, _game.Lovers(stage: RomanceStage.Married) with { Status = Status.BestFriends });
        _game.Are(goes, son, new() { Status = Status.BestFriends });
        _game.Are(goes, friend, new() { Status = Status.BestFriends });
        CloseTo[] close = [new(goes, wife, new(Bond.Married, null)), new(goes, son, new(null, new("parent"))), new(goes, friend, new(Bond.BestFriends, null))];
        _game.Do(change => change.SetLeaving(goes, Departure.Retired));
        Assert.Equal(close, _game.Do(UnitsModule.LeaversGo).OfType<CloseTo>());
        Assert.Equal(close, _game.Do(change => change.Return(goes)).OfType<CloseTo>());
        Assert.Equal(close, _game.Do(change => change.Leave(goes, Departure.Dismissed)).OfType<CloseTo>());
    }

    [Fact]
    public void AWeddingThatFellThroughIsDueAnewAfterTheReturn()
    {
        (Id<Unit> ann, Id<Unit> bob) = (_game.Comes(Gender.Woman), _game.Comes(Gender.Man));
        _game.Are(ann, bob, _game.Lovers(stage: RomanceStage.Engaged));
        Retires(bob);
        Assert.False(_game.Now.StillDue(ann, bob));
        WaitUntil(20);
        _game.Do(change => change.Return(bob));
        Assert.Equal((false, 24), (_game.Now.StillDue(ann, bob), _game.Now.PairAt(ann, bob).Romance!.WeddingIn));
    }

    [Fact]
    public void WhenTheContactIsCutNothingIsLeftBetweenThem()
    {
        (Id<Unit> ann, Id<Unit> bob) = (_game.Comes(Gender.Woman), _game.Comes(Gender.Man));
        _game.Are(ann, bob, _game.Lovers(stage: RomanceStage.Married));
        Retires(bob);
        _game.Do(change => change.EndMood(ann, new("heartbroken")));
        _game.Do(change => change.Leave(bob, Departure.ContactCut));
        Assert.Equal((false, false), (_game.Feels(ann, "heartbroken"), _game.Now.IsTaken(ann)));
        Assert.Empty(_game.Now.Of(RelationState.Pairs.Table));
        // Whoever was missed when they retired isn't missed again.
        Id<Unit> father = _game.Comes(Gender.Man);
        _game.IsParentOf(father, ann);
        Retires(father);
        _game.Do(change => change.EndMood(ann, new("family-is-gone")));
        _game.Do(change => change.Leave(father, Departure.ContactCut));
        Assert.False(_game.Feels(ann, "family-is-gone"));
    }

    private void Retires(Id<Unit> unit)
    {
        _game.Do(change => change.SetLeaving(unit, Departure.Retired));
        _game.Do(UnitsModule.LeaversGo);
    }

    private void WaitUntil(int week)
    {
        while (_game.Now.Week() < week) _game.Do(CalendarModule.WeekTurns);
    }
}
