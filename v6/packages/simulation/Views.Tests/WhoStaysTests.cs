using Misfits.Core;
using Misfits.Finds;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The page on which everybody who was uncovered gets their answer.</summary>
public sealed class WhoStaysTests
{
    private static readonly Source From = new(Line.Of("test/from"), WeWereThere: true);
    private readonly TestGame _game = New(Prison, Dormitory, Dormitory);

    [Fact]
    public void TheBestStandsFirstAndEverybodySaysHowLongTheyWaitAndWhereTheyComeFrom()
    {
        Waits(FindKind.Captive, 2);
        Waits(FindKind.Recruit, 4);
        WhoStaysView view = _game.Now.WhoStaysView();
        Assert.Equal([4, 2], view.All.Select(one => one.Who.Star.Whole));
        Assert.Equal([true, false], view.All.Select(one => one.IsRecruit));
        Assert.All(view.All, one => Assert.Equal((3, SourceKind.Quest, false), (one.WeeksLeft, one.From.Kind, one.IsLeaving)));
        Assert.Equal((0, Misfits.Captives.Pens.AllPens(_game.Now)), (view.Pens.Taken, view.Pens.All));
        Assert.Equal(view.Beds.Taken, _game.Now.Roster().Count(one => one.Standing == Standing.Merc));
    }

    [Fact]
    public void TheirPageSaysWhatCanBeDoneAndNothingThatOnlyOursHave()
    {
        Id<Unit> recruit = Waits(FindKind.Recruit, 3), captive = Waits(FindKind.Captive, 3);
        PersonPageView page = _game.Now.PersonPage(recruit), bound = _game.Now.PersonPage(captive);
        Assert.Equal((null, null), (page.Since, page.Spirits));
        Assert.NotNull(page.Attack);
        Assert.Null(bound.Attack);
        Assert.Equal([DeedKind.Joins, DeedKind.IsTurnedAway], page.Deeds.Select(deed => deed.Kind));
        Assert.Equal([DeedKind.IsCaptured, DeedKind.IsTurnedAway], bound.Deeds.Select(deed => deed.Kind));
    }

    [Fact]
    public void WhoIsTurnedAwayIsStampedAndCanOnlyBeAskedToWaitAfterAll()
    {
        Id<Unit> recruit = Waits(FindKind.Recruit, 3);
        _game.Must(new TurnAway([recruit]));
        Assert.True(_game.Now.WhoStaysView().All[0].IsLeaving);
        Assert.Equal(StampKind.Leaves, _game.Now.PersonView(recruit).Stamp!.Kind);
        PersonDeed undo = Assert.Single(_game.Now.PersonPage(recruit).Deeds);
        _game.Must(undo.Does);
        Assert.Null(_game.Now.PersonView(recruit).Stamp);
    }

    /// <summary>D-1103 point 4775: who was sent away still keeps the page open, for that can be taken back, but waits for no answer.</summary>
    [Fact]
    public void WhoIsTurnedAwayWaitsForNoAnswer()
    {
        Id<Unit> first = Waits(FindKind.Recruit, 3);
        Waits(FindKind.Captive, 3);
        Assert.Equal((0, 2, null), Menu());
        _game.Must(new TurnAway([first]));
        Assert.Equal((0, 1, null), Menu());
        Assert.Equal((2, 1), (_game.Now.FortuneView().Waiting, _game.Now.FortuneView().AwaitAnswer));

        (int, int, Line?) Menu() => _game.Now.FortPageView(null).Menus.Single(menu => menu.To == Goes.Fortune) is var fortune ? (fortune.Waiting, fortune.AwaitAnswer, fortune.Opens) : default;
    }

    /// <summary>D-1103 point 4781: whoever joins counts, at work or not.</summary>
    [Fact]
    public void HiringAboveTheManpowerLimitIsAskedAboutFirst()
    {
        Id<Unit> recruit = Waits(FindKind.Recruit, 3), captive = Waits(FindKind.Captive, 3);
        Amount limit = _game.Now.ManpowerLimit().Total;
        while (_game.Now.ManpowerOfCompany() + Amount.Of(1) < limit) _game.Joins(Standing.Merc);
        Assert.Null(_game.Now.CrowdedBy(new Hire(recruit)));
        _game.Joins(Standing.Merc);
        Assert.Null(_game.Now.Refuse(new Hire(recruit)));
        Assert.Equal(new CrowdedView(limit + Amount.Of(1), limit, IsHired: true), _game.Now.CrowdedBy(new Hire(recruit)));
        Assert.Null(_game.Now.CrowdedBy(new Capture(captive)));
    }

    [Fact]
    public void StarsAddUpAndTheRestNarrowsIt()
    {
        Waits(FindKind.Recruit, 4);
        Waits(FindKind.Captive, 4);
        Waits(FindKind.Recruit, 2);
        Waits(FindKind.Recruit, 1);
        Seq<NewcomerView> all = _game.Now.WhoStaysView().All;
        NewcomersBy by = NewcomersBy.Everybody.Turned(4).Turned(2);
        Assert.Equal(3, all.By(by).Count);
        Assert.Equal(2, all.By(by.Turned(Standing.Merc)).Count);
        Assert.Equal(all, all.By(by.Turned(4).Turned(2)));
        Assert.Empty(all.By(by with { OnlyLeaving = true }));
        Key<Skill> skill = all[0].Who.Skills[0].Skill;
        Assert.All(all.By(NewcomersBy.Everybody with { Skill = skill }), one => Assert.Contains(one.Who.Skills, own => own.Skill == skill));
    }

    private Id<Unit> Waits(FindKind kind, int star)
    {
        HashSet<Id<Unit>> before = [.. _game.Now.WhoWaits().Select(one => one.Unit)];
        _game.Do(change => change.AddCovered(new(kind, Star.Of(star)), From));
        _game.Must(new OpenFinds(_game.Now.Unopened().Select(find => find.Id).ToSeq()));
        return _game.Now.WhoWaits().Select(one => one.Unit).Single(unit => !before.Contains(unit));
    }
}
