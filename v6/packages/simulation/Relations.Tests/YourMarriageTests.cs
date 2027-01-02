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

    public YourMarriageTests()
    {
        (_you, _love) = (_game.YouCome(Gender.Man), _game.Comes(Gender.Woman, "straight"));
        _game.Do(change => change.HasReached(271));
    }

    /// <summary>Nobody has to wait for it but the player's own person (D-1103 point 4711).</summary>
    [Fact]
    public void TheLoveInterestWaitsForItsStepOfTheLadder()
    {
        TestGame game = Company.New();
        (Id<Unit> _, Id<Unit> love) = (game.YouCome(Gender.Man), game.Comes(Gender.Woman, "straight"));
        Assert.Equal("prestige/opens-at", game.Refused(new ChooseLoveInterest(love)));
        game.Do(change => change.HasReached(271));
        game.Must(new ChooseLoveInterest(love));
        Assert.True(game.Now.Holds([new YouHave(OfYours.LoveInterest)], Cast.Nobody));
    }

    /// <summary>It is the player's own person alone who waits: mercs love and marry each other from the first week, and nobody's wedding counts as the player's.</summary>
    [Fact]
    public void MercsLoveEachOtherBeforeThat()
    {
        TestGame game = Company.New();
        Id<Unit> you = game.YouCome(Gender.Man), her = game.Comes(Gender.Woman), his = game.Comes(Gender.Man);
        game.Are(her, his, game.Lovers());
        Assert.Equal(his, game.Now.PartnerOf(her));
        game.Do(change => change.Marry(her, his));
        Assert.Equal((RomanceStage.Married, null), (game.Now.PairAt(her, his).Romance?.Stage, game.Now.PartnerOf(you)));
        Assert.False(game.Now.Holds([new YouHave(OfYours.Spouse)], Cast.Nobody));
    }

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

    /// <summary>Their parents marry, and the two are step-family: nobody is a couple with their own.</summary>
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void WhoBecomesFamilyIsCourtedNoMore(bool hasProposed)
    {
        Id<Unit> mother = _game.Comes(Gender.Woman), father = _game.Comes(Gender.Man);
        _game.IsParentOf(mother, _you);
        _game.IsParentOf(father, _love);
        _game.Must(new ChooseLoveInterest(_love));
        _game.Are(_you, _love, new() { Status = Status.Friends });
        if (hasProposed) _game.Must(new Propose());
        _game.Do(change => change.Marry(mother, father));
        Assert.Equal((new(null, false, false), false), (_game.Now.Courtship(), _game.Now.StillDue(_you, _love)));
        Assert.Equal("relations/is-family", _game.Refused(new ChooseLoveInterest(_love)));
    }

    /// <summary>Whoever they marry next hasn't been asked.</summary>
    [Fact]
    public void WithANewSpouseNobodyTriesForAChildUntilToldTo()
    {
        _game.AreMarried(_you, _love, opinion: 50, since: 10);
        _game.Must(new TryForAChild(true));
        _game.Do(change => change.Leave(_love, Departure.Dismissed));
        Assert.False(_game.Now.Courtship().TriesForAChild);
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
