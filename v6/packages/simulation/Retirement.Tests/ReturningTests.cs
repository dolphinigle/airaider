using Misfits.Asks;
using Misfits.Core;
using Misfits.Needs;
using Misfits.Relations;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;

namespace Misfits.Retirement.Tests;

public sealed class ReturningTests
{
    private readonly TestGame _game = PostGame.New();

    [Fact]
    public void WhoeverIsCalledBackIsThereAWeekLater()
    {
        Id<Unit> ann = _game.Veteran(), bob = _game.Veteran();
        _game.Retires(ann);
        _game.Retires(bob);
        int beds = _game.Now.FreeBeds(Standing.Merc);
        _game.Must(new Rehire(ann));
        Assert.Equal((Standing.Retired, ann, beds - 1), (_game.Now.Unit(ann).Standing, _game.Now.WhoComesBack(), _game.Now.FreeBeds(Standing.Merc)));
        Assert.Equal(["retirement/is-coming", "retirement/is-coming", "retirement/not-coming"], [_game.Refused(new Rehire(ann)), _game.Refused(new Rehire(bob)), _game.Refused(new CallOff(bob))]);
        _game.SaveAndLoad();
        _game.EndAWeek();
        Assert.Equal((Standing.Merc, 4, 0, beds - 1), (_game.Now.Unit(ann).Standing, _game.Now.Unit(ann).BackSince, _game.Now.WeeksAsMerc(ann), _game.Now.FreeBeds(Standing.Merc)));
        Assert.Null(_game.Now.WhoComesBack());
        Assert.Equal([bob], _game.Now.Retired());
        Returner told = _game.Now.NewsOfRetirement(4).Returner!;
        Assert.Equal((ann, ann, "retire/i-am-back"), (told.Unit, told.OwnWords.By, told.OwnWords.Moment.Name));
        Assert.StartsWith($"retirement/jobs/{_game.Now.EpilogueOf(ann)!.Job}/returns-", ((Phrase)told.Title).Line.Key, StringComparison.Ordinal);
        _game.WaitUntil(19);
        Assert.Equal("retirement/too-early", _game.Refused(new Retire(ann)));
        _game.WaitUntil(20);
        Assert.Null(_game.Refused(new Retire(ann)));
    }

    [Fact]
    public void ACallCanBeTakenBack()
    {
        Id<Unit> ann = _game.Veteran();
        _game.Retires(ann);
        int beds = _game.Now.FreeBeds(Standing.Merc);
        _game.Must(new Rehire(ann));
        Assert.NotNull(_game.Asked<ReturnDealt>(ann));
        _game.Must(new CallOff(ann));
        Assert.Equal((beds, null, null), (_game.Now.FreeBeds(Standing.Merc), _game.Now.WhoComesBack(), _game.Now.NewsOfRetirement(3).Returner));
        Assert.Null(_game.Asked<ReturnDealt>(ann));
        _game.EndAWeek();
        Assert.Equal([ann], _game.Now.Retired());
    }

    [Fact]
    public void NobodyComesBackWithoutABed()
    {
        Id<Unit> ann = _game.Veteran();
        _game.Retires(ann);
        while (_game.Now.FreeBeds(Standing.Merc) > 0) _game.Joins(Standing.Merc);
        Assert.Equal("retirement/no-bed", _game.Refused(new Rehire(ann)));
    }

    [Fact]
    public void SomebodyWhoIsGladSaysSo()
    {
        Id<Unit> ann = _game.Veteran(), friend = _game.Joins(Standing.Merc), comrade = _game.Joins(Standing.Merc);
        _game.Are(ann, friend, new() { Status = Status.BestFriends });
        _game.Think(ann, comrade, 60);
        _game.Retires(ann);
        _game.Must(new Rehire(ann));
        Assert.Equal((friend, "retire/closest-is-back"), Says());
        _game.Must(new Dismiss(friend));
        _game.EndAWeek();
        Assert.Equal((comrade, "retire/comrade-is-back"), Says());

        (Id<Unit>, string) Says() => _game.Now.NewsOfRetirement(3).Returner!.Remark is { } remark ? (remark.By, remark.Moment.Name) : default;
    }

    [Theory]
    [InlineData(5, 6)]
    [InlineData(21, 86)]
    public void TheyComeBackInHalfOfTheSpiritsTheyNeed(int level, int morale)
    {
        Id<Unit> ann = _game.Veteran("cooking", level);
        _game.Retires(ann);
        _game.Must(new Rehire(ann));
        _game.EndAWeek();
        Assert.Equal(Amount.Of(morale), _game.Now.SpiritsNow(ann).Points);
    }

    [Fact]
    public void WhoeverRetiresAgainLeadsTheSameLife()
    {
        Id<Unit> ann = _game.Veteran();
        _game.Retires(ann);
        Epilogue epilogue = _game.Now.EpilogueOf(ann)!;
        _game.Must(new Rehire(ann));
        _game.EndAWeek();
        _game.WaitUntil(40);
        _game.Must(new Retire(ann));
        Assert.Equal((epilogue, ann), (_game.Now.EpilogueOf(ann), _game.Now.NewsOfRetirement(41).Leaver!.Unit));
        Assert.DoesNotContain(_game.Now.OpenRequests(), request => request.Dealt is EpilogueDealt && request.Round > 3);
    }
}
