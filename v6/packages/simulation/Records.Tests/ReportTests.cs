using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Fort;
using Misfits.Needs;
using Misfits.Prestige;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>What the report of a week has, who says something about it, and what of it is kept for good.</summary>
public sealed class ReportTests
{
    private static readonly Key<Skill> Melee = new("melee");

    private readonly TestGame _game = New();
    private readonly Id<Unit> _ann, _bob, _cid;

    public ReportTests()
    {
        (_ann, _bob, _cid) = (_game.JoinsPlain(Standing.Merc, "melee", 5), _game.JoinsPlain(Standing.Merc, "melee", 5), _game.JoinsPlain(Standing.Thrall, "melee", 5));
        _game.Do(change => change.BeginGoals([]));
    }

    [Fact]
    public void TheReportHasWhatTheWeekBroughtAndTheNextOneBeginsEmpty()
    {
        LevelRose rose = new(_ann, 6);
        Tell(new SkillLevelRose(_ann, Melee, 6), rose, new JobLeft(_ann, Farmer), new XpGained(_bob, Melee, Amount.Zero, Teacher.Work, Unlearned.Full), new XpGained(_bob, Melee, Much(3), Teacher.Work, Unlearned.None));
        WeekReport report = Close();
        Assert.Equal((_game.Now.Week(), 3), (report.Week, report.Facts.Count));
        Assert.Contains(rose, report.Facts);
        Assert.Empty(Close().Facts);
    }

    [Fact]
    public void WhatCountsMostIsSpokenOfFirstByAtMostFourAndNobodyTwice()
    {
        Id<Unit>[] more = [.. Enumerable.Range(0, 5).Select(_ => _game.JoinsPlain(Standing.Merc, "melee", 5))];
        Tell(new LevelRose(_ann, 6), new LevelRose(_bob, 6), new TierRaised(Farm, 2), new Units.Healed(more[0], new(new(1), more[0], new("cuts"), Stars(1), 1, 1), By: null), new SkillLevelRose(more[1], Melee, 6), Held(more[2]), Held(more[3]));
        Seq<Remark> comments = Close().Comments;
        Assert.Equal(["morale-too-low-to-level", "i-went-up-a-level", "healed", "i-got-better-at-my-skill"], comments.Select(one => one.Moment.Name.Split('/')[1]));
        Assert.Equal(4, comments.Select(one => one.By).Distinct().Count());
        Assert.Contains(comments[0].By, more[2..4]);
    }

    [Fact]
    public void WhoeverItIsAboutDoesNotSayItAndWhoeverIsGoneSaysNothing()
    {
        for (int week = 0; week < 5; week++)
        {
            Id<Unit> dan = _game.JoinsPlain(Standing.Thrall, "melee", 1);
            Close();
            _game.Do(change => change.Leave(dan, Departure.Sold));
            Remark farewell = Assert.Single(Close().Comments, one => one.Moment.Name == "week/somebody-was-sold");
            Assert.Equal(dan, farewell.About);
            Assert.NotEqual(dan, farewell.By);
            _game.NextWeek();
        }
    }

    [Fact]
    public void WhatSomebodySaidLastWeekTheyDoNotSayAgain()
    {
        bool[] said = [.. Enumerable.Range(0, 3).Select(_ =>
        {
            Tell(Held(_ann));
            return Close().Comments.Any(one => one.By == _ann && one.Moment.Name == "week/morale-too-low-to-level");
        })];
        Assert.Equal([true, false, true], said);
    }

    [Fact]
    public void AMomentOfMercsIsSaidByMercs()
    {
        Tell(Held(_cid));
        Assert.DoesNotContain(Close().Comments, one => one.Moment.Name == "week/morale-too-low-to-level");
    }

    [Fact]
    public void WhatTheNewspaperTellsIsLeftToIt()
    {
        Tell(new BuildingBuilt(Farm, new(0, 1)));
        Assert.DoesNotContain(Close().Comments, one => one.Moment.Name == "week/new-building");
        Assert.Single(_game.Now.HeardSoFar());
    }

    [Fact]
    public void AWeekInBriefStaysForGood()
    {
        _game.Hold(("gold", 500), ("prestige", 40));
        _game.Do(change =>
        {
            change.Gain(Holdings.Gold, Much(70), Line.Of("test/from"));
            change.Gain(Holdings.Gold, Much(30), Line.Of("test/from"));
        });
        _game.Do(StockModule.GoodsSpoil);
        _game.Knows(_ann, "melee", 6);
        Tell(new LevelRose(_ann, 6), new WentHungry(_ann, new("food"), 1), new WentHungry(_ann, new("drink"), 1), new WentHungry(_bob, new("food"), 1),
            Done(new AsksGoods(new("bread"), Much(5)), 60), Done(new AsksLoan(Melee, 1, Share.All), 90, _bob));
        Close();
        WeekInBrief week = _game.Now.InBrief(_game.Now.Week())!;
        Assert.Equal((Much(100), Much(40), 2, Much(60)), (week.GoldIn, week.Prestige, week.Hungry, week.GoldForGoods));
        Assert.Equal((new LevelReached(_ann, Melee, 6), new WorkedElsewhere(_bob, Much(90))), (Assert.Single(week.Levels), Assert.Single(week.LentOut)));
        Assert.Equal((_game.Now.Buildings().Count, null), (week.Buildings, week.Quest));
    }

    [Fact]
    public void TheQuestIsKeptWithWhoDidMostAndWhoWasHurt()
    {
        Walk walk = _game.AQuest(new("hard"), _ann, _bob);
        FightSummary fight = walk.Fights[0];
        // 300 dealt against 200 dealt and 120 given.
        walk = walk with { Fights = [fight with { Squad = [fight.Squad[0] with { Dealt = Much(300) }, fight.Squad[1] with { Dealt = Much(200), Healed = Much(120) }] }] };
        _game.ComesHome(walk, change =>
        {
            change.Wounds(_ann, "cuts", 1);
            change.Tell(new Wounded(_ann, change.Now.WoundsOf(_ann)[0]));
        });
        Close();
        QuestInBrief quest = _game.Now.InBrief(_game.Now.Week())!.Quest!;
        Assert.Equal((true, (Id<Unit>?)_bob, new Key<Difficulty>("hard")), (quest.IsWon, quest.MostValuable, quest.Difficulty));
        Assert.Equal([_ann, _bob], quest.Squad);
        Assert.Equal([_ann], quest.Hurt);
    }

    [Theory]
    [InlineData(10, 4, 3)]
    [InlineData(12, 4, 3)]
    [InlineData(13, 4, null)]
    [InlineData(0, 4, 0)]
    public void AGoodIsSoonGoneAtLastWeeksPace(int left, int used, int? weeks)
    {
        Key<Good> bread = new("bread");
        Line why = Line.Of("test/from");
        _game.Hold(("bread", used));
        _game.Do(change => change.Use(bread, Much(used), Much(used), why));
        _game.Do(StockModule.GoodsSpoil);
        // What comes and goes since then is another week's.
        _game.Hold(("bread", left));
        Assert.Equal(weeks, _game.Now.SoonGone().Where(one => one.Good == bread).Select(one => (int?)one.Weeks).SingleOrDefault());
    }

    private static XpGained Held(Id<Unit> unit) => new(unit, Melee, Amount.Zero, Teacher.Work, Unlearned.Full);

    private SideQuestDone Done(Asked asks, int gold, Id<Unit>? who = null) => new(new SideQuest(new(1), Board.GoodsAndLoans, asks, _game.Now.Week(), _game.Now.Week(), 0) { Who = who }, Much(gold));

    [Fact]
    public void AFewSaySomethingOfANewTierButNotOfTheFirst()
    {
        Key<Tier> first = TierOf(1), second = TierOf(2);
        Tell(new TierReached(first));
        Assert.Empty(Close().AtNewTier);
        Tell(new TierReached(second));
        Seq<Remark> said = Close().AtNewTier;
        Assert.Equal([_ann, _bob, _cid], said.Select(one => one.By).Order());
        Assert.All(said, one => Assert.Equal("prestige/tier-2", one.Moment.Name));

        Key<Tier> TierOf(int order) => _game.Now.Defs<Tier>().Single(tier => tier.Order == order).Key;
    }

    private void Tell(params Fact[] facts) => _game.Do(change =>
    {
        foreach (Fact fact in facts) change.Tell(fact);
    });

    private WeekReport Close()
    {
        _game.Do(RecordsModule.CloseWeek);
        return _game.Now.LastReport()!;
    }
}
