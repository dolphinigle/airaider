using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Events;
using Misfits.Fort;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>The company's chronicle: what it says of a year, and how its weeks are told.</summary>
public sealed class YearPageTests
{
    private readonly TestGame _game = New();
    private readonly Id<Unit> _ann, _bob;

    public YearPageTests()
    {
        (_ann, _bob) = (_game.JoinsPlain(Standing.Merc, "melee", 5), _game.JoinsPlain(Standing.Merc, "melee", 5));
        _game.Do(change => change.BeginGoals([]));
    }

    [Fact]
    public void ItSaysHowManyWereWonAndARaidIsOneOfThem()
    {
        Walk walk = _game.AQuest(new("hard"), _ann);
        _game.CameWith(walk.Quest.Id, new Raiders(new("bandits")), new RaidCame(walk.Quest.Id, new("bandits")));
        _game.ComesHome(walk);
        EndWeek();
        _game.ComesHome(_game.AQuest(new("easy"), _ann));
        EndWeek();
        _game.ComesHome(_game.AQuest(new("easy"), _ann) with { End = WalkEnd.ShutOut });
        EndWeek();
        YearPage page = _game.Now.YearPage(1);
        Assert.Equal((2, 1), (page.Numbers.QuestsWon, page.Numbers.RaidsBeaten));
        Assert.Equal(_game.Now.Buildings().Count, page.Numbers.Buildings);
        Assert.Equal(3, page.Weeks.Count);
        // It is running: nobody has an award yet.
        Assert.Empty(page.Awards);
    }

    [Fact]
    public void TheStarsSayWhatComesFirstAndTheEventGoesBeforeOthersOfAsMany()
    {
        Event three = _game.Now.Defs<Event>().First(row => row.Star == Stars(3));
        _game.IsInThePaper(three.Key, null, null);
        _game.Do(change => change.Tell(new BuildingBuilt(Farm, new(0, 1))));
        _game.Do(RecordsModule.Print);
        _game.ComesHome(_game.AQuest(new("hard"), _ann));
        EndWeek();
        Seq<YearStory> stories = Assert.Single(_game.Now.YearPage(1).Weeks).Stories;
        Assert.Equal(stories.Select(story => story.Star).OrderDescending(), stories.Select(story => story.Star));
        Assert.IsType<EventOfWeek>(stories.First(story => story.Star == Stars(3)));
        Assert.Equal(Stars(3), Assert.Single(stories.OfType<QuestOfWeek>()).Star);
        Assert.Single(stories.OfType<SmallNewsOfWeek>());
    }

    [Fact]
    public void WhatOnePersonHadIsInABoxOfItsKind()
    {
        _game.Do(change =>
        {
            change.Wounds(_ann, "cuts", 1);
            change.Tell(new Wounded(_ann, change.Now.WoundsOf(_ann)[0]));
            change.Tell(new StarChanged(_bob, new("melee"), Stars(3), Stars(3.5)));
        });
        EndWeek();
        Seq<NewsBox> boxes = Assert.Single(_game.Now.YearPage(1).Weeks).Boxes;
        Assert.Equal([BoxKind.Injured, BoxKind.StarUp], boxes.Select(box => box.Kind));
        Assert.Equal(
            [new() { Unit = _ann, Star = Stars(1) }, new() { Unit = _bob, Skill = new("melee"), Star = Stars(3.5) }],
            boxes.Select(box => Assert.Single(box.Who)));
    }

    [Fact]
    public void WhatTheSmallNewsToldIsInNoBox()
    {
        _game.Do(change =>
        {
            change.Tell(new StarChanged(_bob, new("melee"), Stars(3.5), Stars(4)));
            change.Tell(new SideQuestDone(new SideQuest(new(1), new(), new AsksLoan(new("melee"), 1, Share.All), 1, 1, 0) { Who = _ann }, Much(70)));
        });
        EndWeek();
        Assert.Equal([_ann, _bob], _game.Now.PaperOf(_game.Now.Week())!.News.Select(news => news.A).OfType<Id<Unit>>().Order());
        Assert.Empty(_game.Now.YearPage(1).Weeks[0].Boxes);
    }

    [Fact]
    public void OfMoreThanEightSevenAreShown()
    {
        Id<Unit>[] many = [.. Enumerable.Range(0, 9).Select(_ => _game.JoinsPlain(Standing.Merc, "melee", 5))];
        foreach (Id<Unit> unit in many) _game.Do(change => change.Tell(new StarChanged(unit, new("melee"), Stars(3), Stars(3.5))));
        EndWeek();
        NewsBox box = Assert.Single(_game.Now.YearPage(1).Weeks[0].Boxes, box => box.Kind == BoxKind.StarUp);
        Assert.Equal((7, 2), (box.Who.Count, box.More));
    }

    [Fact]
    public void AWinnerSpeaksAndSomebodyOnTheYear()
    {
        AYearPasses();
        Seq<YearRemark> said = _game.Now.YearPage(1).Said;
        Assert.Equal([null, new Key<Award>("best-worker")], said.Select(one => one.For));
        Assert.Equal(["year/good", "year/best-worker"], said.Select(one => one.Remark.Moment.Name));
        Assert.Equal(_ann, said[1].Remark.By);
        Assert.NotEqual(_ann, said[0].Remark.By);
    }

    [Fact]
    public void AYearThatCostUsFameWasHard()
    {
        _game.Hold(("prestige", 50));
        EndWeek();
        _game.Hold(("prestige", 10));
        AYearPasses();
        Assert.Equal("year/hard", _game.Now.YearPage(1).Said[0].Remark.Moment.Name);
    }

    /// <summary>A thrall speaks as a merc does.</summary>
    [Fact]
    public void AThrallWhoWonSpeaksToo()
    {
        Id<Unit> eve = _game.JoinsPlain(Standing.Thrall, "melee", 5);
        AYearPasses(() => _game.Do(change => change.Tell(new Worked(eve, Farm, Much(50)))));
        Assert.Contains(_game.Now.YearPage(1).Said, one => one.For == new Key<Award>("best-thrall") && one.Remark.By == eve);
    }

    [Fact]
    public void WithTheAiOnItsWordsStandInTheirPlace()
    {
        AYearPasses();
        SaidInPaper paper = new(_game.Now.Week());
        Request open = _game.Now.RequestOf<CommentsDealt>(paper)!;
        Seq<YearRemark> written = _game.Now.YearPage(1).Said;
        _game.Must(new AnswerRequest(open.Id, [new("year", "What a year."), new("award-best-worker", "My back hurts."), new("award-best-worker-sounds", "sad")]));
        Assert.Equal([written[0].Remark with { Says = "What a year." }, written[1].Remark with { Says = "My back hurts.", Sounds = new("sad") }], _game.Now.YearPage(1).Said.Select(one => one.Remark));
        Assert.Null(_game.Now.RequestOf<CommentsDealt>(paper));
    }

    /// <summary>Until the first paper of the next. Ann works the most in the last week.</summary>
    private void AYearPasses(Action? atItsEnd = null)
    {
        foreach (int _ in Enumerable.Range(0, 4)) _game.JoinsPlain(Standing.Merc, "melee", 5);
        while (_game.Now.WeekOfYear(_game.Now.Week()) != _game.Now.WeeksInYear()) _game.NextWeek();
        _game.Do(change => change.Tell(new Worked(_ann, Farm, Much(40))));
        atItsEnd?.Invoke();
        EndWeek();
    }

    private void EndWeek()
    {
        _game.Do(RecordsModule.CloseWeek);
        _game.NextWeek();
        _game.Do(RecordsModule.Print);
    }
}
