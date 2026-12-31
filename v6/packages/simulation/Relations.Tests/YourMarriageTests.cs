using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Relations.Tests;

public sealed class YourMarriageTests
{
    private readonly TestGame _game = Company.New();
    private readonly Id<Unit> _you, _love;

    public YourMarriageTests() => (_you, _love) = (_game.YouCome(Gender.Man), _game.Comes(Gender.Woman, "straight"));

    [Fact]
    public void OnlyWhoCouldBeYourPartnerCanBeCourted()
    {
        Id<Unit> thrall = _game.Comes(Standing.Thrall, Gender.Woman), taken = _game.Comes(Gender.Woman), hers = _game.Comes(Gender.Man), sister = _game.Comes(Gender.Woman), lesbian = _game.Comes(Gender.Woman, "gay"), gone = _game.Comes(Gender.Woman);
        _game.IsParentOf(_game.Comes(Gender.Woman), _you, sister);
        _game.Are(taken, hers, _game.Lovers());
        _game.Do(change => change.Leave(gone, Departure.Dismissed));
        foreach ((Id<Unit> unit, string? why) in new[]
        {
            (_you, "no-merc-to-court"), (thrall, "no-merc-to-court"), (taken, "has-a-partner"), (sister, "is-family"), (lesbian, "does-not-look-at-you"), (_love, null),
        })
            Assert.Equal(why is null ? null : $"relations/{why}", _game.Refused(new ChooseLoveInterest(unit)));
        Assert.NotNull(_game.Refused(new ChooseLoveInterest(gone)));
        _game.Must(new ChooseLoveInterest(_love));
        Assert.Equal("relations/courts-already", _game.Refused(new ChooseLoveInterest(_love)));
        _game.Must(new ForgetLoveInterest());
        Assert.Equal(("relations/courts-nobody", "relations/courts-nobody"), (_game.Refused(new ForgetLoveInterest()), _game.Refused(new Propose())));
    }

    [Fact]
    public void WhoIsCourtedGetsAlongBetterMeetsYouEachWeekAndLovesNobodyElse()
    {
        int before = _game.Now.Between(_you, _love).Chemistry;
        _game.Must(new ChooseLoveInterest(_love));
        Assert.Equal(Math.Min(before + 5, 10), _game.Now.Between(_you, _love).Chemistry);
        Id<Unit> rival = _game.Comes(Gender.Man, "lustful");
        for (int week = 0; week < 200; week++)
        {
            _game.Are(_love, rival, new() { Status = Status.BestFriends });
            _game.Are(_you, _love, new() { Status = Status.BestFriends });
            _game.MeetAWeek();
            Assert.NotEmpty(_game.Now.PairAt(_you, _love).Meetings);
            Assert.Equal((null, null), (_game.Now.PairAt(_love, rival).Romance, _game.Now.PairAt(_you, _love).Romance));
        }
    }

    [Fact]
    public void FriendsMarryWhenTheWeddingIsHeldAndNotBefore()
    {
        _game.Must(new ChooseLoveInterest(_love));
        Assert.Equal("relations/no-friends-yet", _game.Refused(new Propose()));
        _game.Are(_you, _love, new() { Status = Status.Friends });
        Assert.Equal([new WeddingDue(_you, _love)], _game.Must(new Propose()));
        Assert.Equal((true, null), (_game.Now.StillDue(_you, _love), _game.Now.PartnerOf(_you)));
        Assert.Equal(("relations/you-have-proposed", "relations/you-have-proposed", "relations/you-are-not-married"), (_game.Refused(new Propose()), _game.Refused(new ForgetLoveInterest()), _game.Refused(new TryForAChild(true))));
        _game.Do(change => change.Marry(_you, _love));
        Assert.Equal((_love, false, new(null, false, false)), (_game.Now.PartnerOf(_you), _game.Now.StillDue(_you, _love), _game.Now.Courtship()));
        Assert.Equal("relations/you-are-married", _game.Refused(new ChooseLoveInterest(_game.ComesLater(Gender.Woman))));

        // At any opinion: it only ends when one of the two leaves.
        for (int week = 0; week < 100; week++)
        {
            _game.AreMarried(_you, _love, opinion: -100, since: 50);
            _game.MeetAWeek();
            Assert.Equal(_love, _game.Now.PartnerOf(_you));
        }
    }

    [Theory]
    [InlineData(Departure.Dismissed)]
    [InlineData(Departure.Retired)]
    public void WhoLeavesIsCourtedNoMore(Departure by)
    {
        _game.Must(new ChooseLoveInterest(_love));
        _game.Are(_you, _love, new() { Status = Status.Friends });
        _game.Must(new Propose());
        _game.Do(change => change.SetLeaving(_love, by));
        _game.Do(UnitsModule.LeaversGo);
        Assert.Equal((new(null, false, false), false), (_game.Now.Courtship(), _game.Now.StillDue(_you, _love)));
    }

    [Fact]
    public void NobodyMarriesYouUnasked()
    {
        for (int week = 0; week < 350; week++)
        {
            _game.Think(_you, _love, 90);
            _game.MeetAWeek();
            Assert.Null(_game.Now.PairAt(_you, _love).Romance);
        }
        Assert.False(_game.Now.CouldBecomeTied(_you, _love, Bond.Lovers));
    }
}
