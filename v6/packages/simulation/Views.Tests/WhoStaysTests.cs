using Misfits.Core;
using Misfits.Finds;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Views.Tests;

/// <summary>The page on which everybody who was uncovered gets their answer.</summary>
public sealed class WhoStaysTests
{
    private static readonly Source From = new(Line.Of("test/from"), WeWereThere: true);
    private readonly TestGame _game = New(Prison);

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
