using Misfits.Calendar;
using Misfits.Core;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>What is added up in a year, and who gets an award for it.</summary>
public sealed class YearTests
{
    private readonly TestGame _game = New();
    private readonly Id<Unit> _ann, _bob, _cid;

    public YearTests()
    {
        _ann = _game.Joins(Standing.Merc, "melee");
        _game.NextWeek();
        (_bob, _cid) = (_game.Joins(Standing.Merc, "melee"), _game.Joins(Standing.Thrall, "melee"));
    }

    [Fact]
    public void EveryAwardGoesToWhoeverHasTheMostOfIt()
    {
        Walk walk = _game.AQuest(new("hard"), _ann, _bob);
        FightSummary fight = walk.Fights[0];
        _game.ComesHome(walk with
        {
            Fights = [fight with { Squad = [fight.Squad[0] with { Dealt = Much(300), Taken = Much(20) }, fight.Squad[1] with { Dealt = Much(200), Taken = Much(90) }] }],
            Checks = [Tries(_bob, passes: true), Tries(_bob, passes: true), Tries(_ann, passes: true), Tries(_ann, passes: false), Tries(_ann, passes: false)],
        });
        _game.Do(change => change.Wounds(_bob, "cuts", 1));
        Tell(new Worked(_ann, Farm, Much(40)), new Worked(_bob, Farm, Much(30)), new Worked(_bob, Farm, Much(15)), new Worked(_cid, Farm, Much(99)),
            new XpGained(_cid, new("melee"), Much(7), Teacher.Work, Unlearned.None), new Wounded(_bob, _game.Now.WoundsOf(_bob)[0]), Lent(_ann, 120), Lent(_bob, 50));
        YearEnds();
        Assert.Equal(
            [(new("best-fighter"), _ann, Much(300)), (new("best-worker"), _bob, Much(45)), (new("best-thrall"), _cid, Much(99)), (new("toughest"), _bob, Much(90)),
                (new("quick-thinker"), _bob, Much(2)), (new("rising-star"), _cid, Much(7)), (new("most-hurt"), _bob, Much(1)), (new("best-loaner"), _ann, Much(120))],
            AwardsOf(1));
    }

    [Fact]
    public void WhatNobodyDidWinsNothing()
    {
        Tell(new Worked(_ann, Farm, Much(40)));
        YearEnds();
        Assert.Equal([(new("best-worker"), _ann, Much(40))], AwardsOf(1));
    }

    [Fact]
    public void OfTwoWithAsMuchTheOneWhoHasBeenHereLongerGetsIt()
    {
        Tell(new Worked(_bob, Farm, Much(40)), new Worked(_ann, Farm, Much(40)));
        YearEnds();
        Assert.Equal(_ann, Assert.Single(AwardsOf(1)).To);
    }

    [Fact]
    public void WhoeverLeftCanStillWinAsWhatTheyWere()
    {
        Tell(new Worked(_cid, Farm, Much(40)));
        _game.Do(change => change.Leave(_cid, Departure.Sold));
        YearEnds();
        Assert.Equal([(new("best-thrall"), _cid, Much(40))], AwardsOf(1));
    }

    [Fact]
    public void EachYearBeginsAnewAndItsAwardsAreToldInTheNextPaper()
    {
        Tell(new Worked(_ann, Farm, Much(40)));
        Assert.Contains(new YearOver(1), YearEnds());
        int firstPaper = _game.Now.Week() + 1;
        Assert.Equal(firstPaper, _game.Now.MemoriesOf(_ann).Single(memory => memory.Kind.What == Happening.AwardWon).Week);
        _game.NextWeek();
        Assert.DoesNotContain(_game.Do(RecordsModule.CloseWeek), fact => fact is YearOver);
        YearEnds();
        Assert.Single(AwardsOf(1));
        Assert.Empty(AwardsOf(2));
    }

    private static Tried Tries(Id<Unit> by, bool passes) => new(0, by, new("melee"), Share.All, passes, []);

    private SideQuestDone Lent(Id<Unit> who, int gold) => new(new SideQuest(new(1), new(), new AsksLoan(new("melee"), 1, Share.All), _game.Now.Week(), _game.Now.Week(), 0) { Who = who }, Much(gold));

    private void Tell(params Fact[] facts) => _game.Do(change =>
    {
        foreach (Fact fact in facts) change.Tell(fact);
    });

    private Seq<Fact> YearEnds()
    {
        while (_game.Now.WeekOfYear(_game.Now.Week()) != _game.Now.WeeksInYear()) _game.NextWeek();
        return _game.Do(RecordsModule.CloseWeek);
    }

    private (Key<Award> Award, Id<Unit> To, Amount Amount)[] AwardsOf(int year) => [.. _game.Now.AwardsOf(year).Select(one => (one.Award, one.To, one.Amount))];
}
