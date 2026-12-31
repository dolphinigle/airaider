using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Relations.Tests;

public sealed class TiedInContentTests
{
    private readonly TestGame _game = Company.New();
    private readonly Id<Unit> _ann, _bob;

    public TiedInContentTests() => (_ann, _bob) = (_game.Comes(Gender.Woman), _game.Comes(Gender.Man));

    [Theory]
    [InlineData(Bond.Friends, 9, false)]
    [InlineData(Bond.Friends, 12, true)]
    [InlineData(Bond.Rivals, -9, false)]
    [InlineData(Bond.Rivals, -12, true)]
    [InlineData(Bond.Lovers, 9, false)]
    [InlineData(Bond.Lovers, 12, true)]
    public void AnEventBringsThemThereWhoAreHalfwayThere(Bond bond, int opinion, bool isPossible)
    {
        _game.Think(_ann, _bob, opinion);
        Assert.Equal(isPossible, _game.Now.CouldBecomeTied(_ann, _bob, bond));
        if (!isPossible) return;
        _game.Do(change => change.BecomeTied(_ann, _bob, bond));
        Assert.True(_game.Now.AreTied(_bob, _ann, bond));
        Assert.False(_game.Now.CouldBecomeTied(_ann, _bob, bond));
        // What was missing is one more meeting: 8 of 20.
        Assert.Equal(Amount.Of(bond == Bond.Rivals ? -8 : 8), _game.Now.PairAt(_ann, _bob).Meetings[^1].Worth);
        Assert.Equal(bond == Bond.Lovers, _game.Now.PairAt(_ann, _bob).IsCouple);
    }

    [Fact]
    public void AnEventMakesNoLoversOfThoseWhoCannotBe()
    {
        Id<Unit> gay = _game.Comes(Gender.Man, "gay"), taken = _game.Comes(Gender.Man);
        _game.Are(taken, _bob, _game.Lovers());
        foreach (Id<Unit> man in new[] { gay, taken })
        {
            _game.Think(_ann, man, 60);
            Assert.Equal((false, true), (_game.Now.CouldBecomeTied(_ann, man, Bond.Lovers), _game.Now.CouldBecomeTied(_ann, man, Bond.Friends)));
        }
    }

    [Fact]
    public void OfAParentAndAChildTheParentIsNamedFirst()
    {
        _game.IsParentOf(_ann, _bob);
        Assert.Equal((true, false), (_game.Now.AreTied(_ann, _bob, Bond.ParentAndChild), _game.Now.AreTied(_bob, _ann, Bond.ParentAndChild)));
        Assert.False(_game.Now.AreTied(_ann, _bob, Bond.Siblings));
    }

    [Fact]
    public void WhatTheyAreIsSaidInAFewWords()
    {
        Teller teller = new(Texts.Read(TestGame.Folder, "en"));
        string bob = teller.Says(_game.Now, new Somebody(_bob)), ann = teller.Says(_game.Now, new Somebody(_ann));
        Assert.Equal($"just met {bob}", Phrase(_ann, _bob));
        while (_game.Now.Week() < 9) _game.Do(CalendarModule.WeekTurns);
        Assert.Equal($"distant colleague of {bob}", Phrase(_ann, _bob));
        _game.Think(_ann, _bob, 5);
        Assert.Equal($"on good terms with {bob}", Phrase(_ann, _bob));
        _game.Think(_ann, _bob, -6);
        Assert.Equal($"on bad terms with {bob}", Phrase(_ann, _bob));
        _game.Are(_ann, _bob, new() { Status = Status.GoodFriends });
        Assert.Equal($"good friend of {bob}", Phrase(_ann, _bob));
        _game.IsParentOf(_ann, _bob);
        Assert.Equal(($"mother of {bob}, good friend", $"son of {ann}, good friend"), (Phrase(_ann, _bob), Phrase(_bob, _ann)));
        _game.Do(change => change.Leave(_ann, Departure.Sold));
        Assert.Equal($"mother of {bob}, sold", Phrase(_ann, _bob));

        string Phrase(Id<Unit> a, Id<Unit> b) => teller.Tell(_game.Now, _game.Now.Phrase(a, b));
    }

    [Fact]
    public void TheListBeginsWithWhoeverMattersMost()
    {
        Id<Unit> lover = _game.Comes(Gender.Man), rival = _game.Comes(Gender.Man), sister = _game.Comes(Gender.Woman), colleague = _game.Comes(Gender.Man), gone = _game.Comes(Gender.Woman), retired = _game.Comes(Gender.Man);
        _game.IsParentOf(gone, _ann, sister);
        _game.Are(_ann, lover, _game.Lovers());
        _game.Think(_ann, rival, -80);
        _game.Think(_ann, _bob, 30);
        _game.Are(_ann, retired, new() { Status = Status.Friends });
        _game.Do(change => change.Leave(gone, Departure.Dismissed));
        _game.Do(change => change.SetLeaving(retired, Departure.Retired));
        _game.Do(UnitsModule.LeaversGo);
        Relationships all = _game.Now.RelationshipsOf(_ann);
        Assert.Equal([lover, sister, rival, _bob, retired, gone], all.All.Select(one => one.Unit!.Value));
        Assert.Equal([true, true, true, true, false, false], all.All.Select(one => one.Feeling is not null));
        Assert.Equal(1, all.Colleagues);
        Assert.NotEqual(colleague, all.All[0].Unit);
    }
}
