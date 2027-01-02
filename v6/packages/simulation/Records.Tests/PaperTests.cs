using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Epithets;
using Misfits.Events;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;
using static Misfits.TestCompany.Company;

namespace Misfits.Records.Tests;

/// <summary>What the newspaper of a week prints besides its front, and who says something about it.</summary>
public sealed class PaperTests
{
    private readonly TestGame _game = New();
    private readonly Id<Unit> _ann, _bob;

    public PaperTests()
    {
        (_ann, _bob) = (_game.JoinsPlain(Standing.Merc, "melee", 5), _game.JoinsPlain(Standing.Merc, "melee", 5));
        _game.JoinsPlain(Standing.Merc, "melee", 5);
        _game.Do(change => change.BeginGoals([]));
        // A year's first paper is another one.
        _game.NextWeek();
    }

    [Fact]
    public void WhatHappenedIsPrintedOnceWithTheMostStarsOnTop()
    {
        Tell(new BuildingBuilt(Farm, new(0, 1)), new StarChanged(_ann, new("melee"), Stars(3.5), Stars(4)), new BuildingBuilt(Kitchen, new(0, 2)));
        Paper paper = Print();
        Assert.Equal(3, paper.News.Count);
        Assert.Equal(paper.News.OrderByDescending(news => _game.Now.Def(news.News).Star), paper.News);
        SmallNews star = Assert.Single(paper.News, news => news.A == _ann);
        Assert.Equal(new Slot("skill", _game.Now.NameOf(new Key<Skill>("melee"))), Assert.Single(star.With));
        Assert.Empty(_game.Now.HeardSoFar());
        Assert.Empty(Print().News);
    }

    /// <summary>The news of it waits for any of the eighteen masters, and is about the one who was told of.</summary>
    [Fact]
    public void ASecondMasterIsSmallNewsAboutThem()
    {
        Tell(new EpithetEarned(_bob, new("master-of-cooking"), IsFirst: false));
        Assert.Equal(_bob, Assert.Single(Print().News).A);
    }

    [Fact]
    public void TheStoryFitsWhomItIsAbout()
    {
        for (int time = 0; time < 12; time++)
        {
            Tell(new StarChanged(_ann, new("melee"), Stars(3.5), Stars(4)));
            SmallNews news = Assert.Single(Print().News);
            Assert.Contains(_game.Now.Def(news.News).Stories[news.Story - 1].A, new Gender?[] { null, _game.Now.Unit(_ann).Gender });
        }
    }

    [Fact]
    public void AllStoriesThatFitAreToldBeforeOneComesAgain()
    {
        News[] rows = [.. _game.Now.Defs<News>().Where(row => row.After is [Told { Fact: nameof(BuildingBuilt) } told] && row.Key.Name.StartsWith('n') && told.ToString().Contains("farm"))];
        int stories = rows.Sum(row => row.Stories.Count);
        List<(Key<News>, int)> told = [];
        for (int time = 0; time < stories; time++)
        {
            Tell(new BuildingBuilt(Farm, new(0, 1)));
            told.AddRange(Print().News.Select(news => (news.News, news.Story)));
        }
        Assert.Equal((stories, stories), (told.Count, told.Distinct().Count()));
    }

    [Fact]
    public void TwoWoundsOfOnePersonAreOneNews()
    {
        Tell(AWound(_ann), AWound(_ann), AWound(_bob));
        Assert.Equal(2, Print().News.Select(news => news.A).Distinct().Count());
        Tell(AWound(_ann), AWound(_ann), AWound(_bob));
        Assert.Equal(2, Print().News.Count);
    }

    [Fact]
    public void TheFirstWoundOfAllIsNewsOnceAndAfterThatSmallOnesGoToTheReport()
    {
        Tell(AWound(_ann));
        Assert.Equal("first-wound", _game.Now.Def(Assert.Single(Print().News).News).Kind.Name);
        Tell(AWound(_bob));
        Assert.DoesNotContain(_game.Now.HeardSoFar().SelectMany(one => one.News), news => _game.Now.Def(news.News).Kind.Name == "first-wound");
    }

    /// <summary>The first win of all is also the first against its enemy: both are told that week, and neither later (point 4760).</summary>
    [Fact]
    public void AFirstInTwoWaysIsToldInBothAtOnce()
    {
        Assert.Equal(["first-win-against", "first-win-at"], FirstsAfterAWin("easy"));
        Assert.Empty(FirstsAfterAWin("easy"));
    }

    [Fact]
    public void TheVeryFirstWinIsNotToldAfterAnother()
    {
        Assert.Contains("first-win-at", FirstsAfterAWin("medium"));
        Assert.DoesNotContain("first-win-at", FirstsAfterAWin("easy"));
    }

    [Fact]
    public void AtMostTwoNewsHaveACommentAndNobodySpeaksTwiceInAPaper()
    {
        foreach (int _ in Enumerable.Range(0, 6)) _game.JoinsPlain(Standing.Merc, "melee", 1);
        _game.IsInThePaper(AnEvent(Stars(3)), _ann, _bob);
        Tell(new BuildingBuilt(Farm, new(0, 1)), new BuildingBuilt(Kitchen, new(0, 2)), new BuildingBuilt(Smithy, new(0, 3)), new TierRaised(Farm, 2));
        Paper paper = Print();
        Remark[] said = [.. paper.OnTheFront.Select(one => one.Says), .. paper.News.Select(news => news.Comment).OfType<Remark>()];
        Assert.InRange(paper.News.Count(news => news.Comment is not null), 1, 2);
        Assert.Single(paper.OnTheFront);
        Assert.Equal(said.Length, said.Select(one => one.By).Distinct().Count());
    }

    [Fact]
    public void TheirOwnNewsIsToldByThemAndAnybodyElsesByWhoeverIsNotInIt()
    {
        Event own = _game.Now.Defs<Event>().First(row => row.Remark is { Own.Who: StoryPart.A } && row.Cast is { A: Played.Merc, B: null });
        _game.IsInThePaper(own.Key, _ann, null);
        Remark says = Assert.Single(Print().OnTheFront).Says;
        Assert.Equal((_ann, own.Remark!.Own!.Moment), (says.By, says.Moment));
        // They are gone: somebody else has a word for it, and not as if it were theirs.
        _game.NextWeek();
        _game.IsInThePaper(own.Key, _ann, null);
        _game.Do(change => change.Leave(_ann, Departure.Dismissed));
        says = Assert.Single(Print().OnTheFront).Says;
        Assert.Equal((true, own.Remark.Moment), (says.By != _ann, says.Moment));
    }

    [Theory]
    [InlineData(1, EngravingKind.Large, 2)]
    [InlineData(2, EngravingKind.Advert, 3)]
    [InlineData(3, null, 0)]
    [InlineData(5, null, 0)]
    public void ASmallStoryLeavesRoomForEngravings(int stars, EngravingKind? kind, int many)
    {
        _game.IsInThePaper(AnEvent(Stars(stars)), null, null);
        Paper paper = Print();
        Assert.Equal(many, paper.Middle.Count);
        Assert.All(paper.Middle, one => Assert.Equal(kind, _game.Now.Def(one).Kind));
        Assert.Equal(_game.Now.The<RecordNumbers>().AtTheSide.SelectMany(what => Enumerable.Repeat(what.Kind, what.Many)), paper.Side.Select(one => _game.Now.Def(one).Kind));
    }

    [Fact]
    public void AWeekWithoutAStoryHasOneLargePictureAndAFullFrontHasNone()
    {
        Assert.Equal(EngravingKind.Large, _game.Now.Def(Assert.Single(Print().Middle)).Kind);
        // Two that never wait fill it, whatever their stars.
        foreach (int _ in Enumerable.Range(0, 2)) _game.IsInThePaper(AnEvent(Stars(1)), null, null);
        Assert.Empty(Print().Middle);
        // The year's first is the special edition.
        while (_game.Now.WeekOfYear(_game.Now.Week()) != 1) _game.NextWeek();
        Assert.Empty(Print().Middle);
    }

    [Fact]
    public void EveryEngravingIsSeenOnceBeforeOneComesAgain()
    {
        int large = _game.Now.Defs<Engraving>().Count(row => row.Kind == EngravingKind.Large);
        List<Key<Engraving>> seen = [];
        while (seen.Count < large) seen.AddRange(Print().Middle);
        Assert.Equal((105, 105), (seen.Count, seen.Distinct().Count()));
    }

    [Fact]
    public void WhatTheNewWeekBroughtIsInThePaperAndInTheNextReportWithoutASecondComment()
    {
        _game.Do(RecordsModule.CloseWeek);
        Tell(AWound(_ann), new LevelRose(_bob, 6));
        Assert.Single(Print().News);
        _game.Do(RecordsModule.CloseWeek);
        WeekReport report = _game.Now.LastReport()!;
        Assert.Equal(2, report.Facts.Count);
        Assert.Contains(report.Comments, one => one.By == _bob);
    }

    [Fact]
    public void AnOldPaperLooksAsItDid()
    {
        Tell(new BuildingBuilt(Farm, new(0, 1)));
        Paper paper = Print();
        int week = _game.Now.Week();
        _game.NextWeek();
        Print();
        Assert.Equal(paper, _game.Now.PaperOf(week));
        Assert.Null(_game.Now.PaperOf(week - 1));
    }

    [Fact]
    public void TheAiPutsCommentsInTheirOwnWordsAndWhatItLeavesOutStays()
    {
        Tell(new LevelRose(_ann, 6));
        _game.Do(RecordsModule.CloseWeek);
        _game.NextWeek();
        Tell(new BuildingBuilt(Farm, new(0, 1)), new BuildingBuilt(Kitchen, new(0, 2)));
        Paper before = Print();
        Seq<Remark> ofReport = _game.Now.LastReport()!.Comments;
        Request open = _game.Now.RequestOf<CommentsDealt>(new SaidInPaper(_game.Now.Week()))!;
        int spoken = before.News.Index().First(one => one.Item.Comment is not null).Index;
        _game.Must(new AnswerRequest(open.Id, [new($"news-{spoken + 1}", "Now we can eat."), new($"news-{spoken + 1}-sounds", "sad")]));
        SmallNews after = _game.Now.PaperOf(_game.Now.Week())!.News[spoken];
        Assert.Equal(before.News[spoken].Comment! with { Says = "Now we can eat.", Sounds = new("sad") }, after.Comment);
        Assert.NotEmpty(ofReport);
        Assert.Equal(ofReport, _game.Now.LastReport()!.Comments);
        _game.SaveAndLoad();
        Assert.Equal(after, _game.Now.PaperOf(_game.Now.Week())!.News[spoken]);
    }

    [Fact]
    public void AnEventIsToldInTheWordsOfTheAiOnceItHasTheTitleAndTheText()
    {
        _game.IsInThePaper(AnEvent(Stars(3)), _ann, _bob);
        Paper before = Print();
        FrontComment front = Assert.Single(before.OnTheFront);
        Request open = _game.Now.RequestOf<StoryDealt>(new ToldOnTheFront(front.Of))!;
        Assert.Equal([_game.Now.Unit(_ann).Name, _game.Now.Unit(_bob).Name], ((StoryDealt)open.Dealt).People.Select(one => one.Who.Name));
        _game.Must(new AnswerRequest(open.Id, [new("title", "A Fine Day"), new("text", "Everybody came."), new("comment", "I was there first.")]));
        Assert.Equal(new StoryInWords("A Fine Day", "Everybody came."), _game.Now.NewsStory(front.Of)!.InWords);
        Assert.Equal("I was there first.", Assert.Single(_game.Now.PaperOf(_game.Now.Week())!.OnTheFront).Says.Says);
        _game.SaveAndLoad();
        Assert.Equal("A Fine Day", _game.Now.NewsStory(front.Of)!.InWords?.Title);
    }

    [Fact]
    public void ATitleWithoutItsTextLeavesTheWrittenStory()
    {
        _game.IsInThePaper(AnEvent(Stars(3)), _ann, _bob);
        FrontComment front = Assert.Single(Print().OnTheFront);
        _game.Must(new AnswerRequest(_game.Now.RequestOf<StoryDealt>(new ToldOnTheFront(front.Of))!.Id, [new("title", "A Fine Day")]));
        Assert.Null(_game.Now.NewsStory(front.Of)!.InWords);
    }

    private Key<Event> AnEvent(Star star) => _game.Now.Defs<Event>().First(row => row.Star == star && row.Remark is { Own: null }).Key;

    private static Wounded AWound(Id<Unit> unit) => new(unit, new(new(1), unit, new("arm"), Stars(2), 1, 1));

    private void Tell(params Fact[] facts) => _game.Do(change =>
    {
        foreach (Fact fact in facts) change.Tell(fact);
    });

    /// <summary>By their kinds.</summary>
    private string[] FirstsAfterAWin(string difficulty)
    {
        _game.ComesHome(_game.AQuest(new(difficulty), _ann, _bob));
        return [.. Print().News.Select(news => _game.Now.Def(news.News).Kind.Name).Where(kind => kind.StartsWith("first-win", StringComparison.Ordinal)).Order()];
    }

    private Paper Print()
    {
        _game.Do(RecordsModule.Print);
        return _game.Now.PaperOf(_game.Now.Week())!;
    }
}
