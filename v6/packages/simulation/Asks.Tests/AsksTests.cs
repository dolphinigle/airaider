using Misfits.Core;
using Misfits.Testing;
using Xunit;

namespace Misfits.Asks.Tests;

public sealed class AsksTests
{
    /// <summary>Somebody's card, as Units will ask for it.</summary>
    private sealed record CardDealt(Seq<string> Backgrounds, Seq<string> Archetypes) : Dealt
    {
        public override AskSwitch Switch => AskSwitch.NamesAndDescriptions;
        public override IEnumerable<Field> Form() => [Field.OneOf("background", Backgrounds), Field.SomeOf("archetypes", Archetypes, 1, 2), Field.Text("biography", 480), Field.Text("greeting", 140)];
    }

    private sealed record SplashDealt(string Look) : Dealt
    {
        public override AskSwitch Switch => AskSwitch.Button;
        public override IEnumerable<Field> Form() => [Field.FileNumber("file")];
    }

    private sealed record Person(int Number) : Whom;

    private sealed class Kinds : Module
    {
        public override void Add(Registry to)
        {
            to.Says<CardDealt>();
            to.Says<SplashDealt>();
            to.Whom<Person>();
        }
    }

    private static readonly Person Ann = new(87), Bob = new(88);
    private static readonly CardDealt Card = new(["Baker", "Miller"], ["Joker", "Mentor", "Brute"]);
    private static readonly Seq<Filled> Written = [new("background", "Baker"), new("archetypes", "Brute"), new("biography", Line.Of("test/biography")), new("greeting", Line.Of("test/greeting"))];
    private static readonly TestGame Rules = new(new AsksModule(), new Kinds());

    private readonly TestGame _game = Rules.Again();

    private Seq<Said> Says(string field, Person? of = null) => _game.Now.TextOf<CardDealt>(of ?? Ann, field);
    private Id<Request> Ask(Person of, AskedFor when = AskedFor.ThisRound) => Assert.IsType<Asked>(Assert.Single(_game.Do(change => change.Ask(of, Card, Written, when)))).Request;
    private Id<Request> AskToDraw() => Assert.IsType<Asked>(Assert.Single(_game.Do(change => change.Ask(Ann, new SplashDealt("red hair"), [])))).Request;

    private void EndWeek()
    {
        _game.Do(AsksModule.RoundBegins);
        _game.Do(AsksModule.OldOnesClose);
    }

    [Fact]
    public void WhatIsWrittenStandsUntilTheAnswerIsThere()
    {
        Id<Request> asked = Ask(Ann);
        Assert.Equal([new Phrase(Line.Of("test/greeting"))], Says("greeting"));
        Assert.Equal([new Answered(asked, "CardDealt", Ann)], _game.Must(new AnswerRequest(asked, [new("greeting", "Hello there.")])));
        Assert.Equal([new Word("Hello there.")], Says("greeting"));
    }

    [Fact]
    public void ABadFieldKeepsWhatIsWrittenAndTheRestIsTaken()
    {
        Id<Request> asked = Ask(Ann);
        _game.Must(new AnswerRequest(asked, [new("background", "Blacksmith"), new("archetypes", "mentor", "Clown", "Joker"), new("biography", new string('a', 481)), new("greeting", "Hi."), new("shoe size", "43")]));
        Assert.Equal([new Word("Baker")], Says("background"));
        Assert.Equal([new Word("Mentor"), new Word("Joker")], Says("archetypes"));
        Assert.Equal([new Phrase(Line.Of("test/biography"))], Says("biography"));
        Assert.Equal([new Word("Hi.")], Says("greeting"));
        Assert.Empty(Says("shoe size"));
    }

    [Fact]
    public void AnAnswerWithNothingGoodInItClosesTheRequest()
    {
        Id<Request> asked = Ask(Ann);
        Assert.Equal([new RequestClosed(asked, "CardDealt", Ann)], _game.Must(new AnswerRequest(asked, [new("background", "Blacksmith")])));
        Assert.Equal([new Word("Baker")], Says("background"));
    }

    [Fact]
    public void AllThatIsAskedAboutSomebodyGoesWithThem()
    {
        Ask(Ann);
        Id<Request> drawn = AskToDraw(), other = Ask(Bob);
        Assert.Equal(2, _game.Now.RequestsOf(Ann).Count);
        _game.Do(change => change.CloseRequestsOf(Ann));
        Assert.Null(_game.Now.RequestOf(drawn));
        Assert.Equal([other], _game.Now.OpenRequests().Select(request => request.Id));
    }

    [Fact]
    public void OfSeveralLinesABadOneIsPassedOver() =>
        Assert.Equal(["Hello.", "Hm."], Field.Texts("lines", mostLetters: 10, most: 2).Checked([" \"Hello.\" ", "Far too long a line.", "", "Hm.", "Bye."]));

    [Fact]
    public void WhereSoManyAreNeededOneBadOneSpoilsThemAll()
    {
        Field three = Field.Each("numbers", 3, text => text.All(char.IsDigit) ? text : null);
        Assert.Equal(["1", "2", "3"], three.Checked(["1", "2", "3"]));
        Assert.Null(three.Checked(["1", "two", "3"]));
        Assert.Null(three.Checked(["1", "two", "3", "4"]));
    }

    [Fact]
    public void NothingSaidIsAnAnswerTooWhereWordsAreTakenAsTheyAre()
    {
        Assert.Equal([""], Field.AsItIs("sound", 10).Checked([""]));
        Assert.Null(Field.AsItIs("sound", 10).Checked([]));
    }

    [Fact]
    public void AnAnswerIsFrozen()
    {
        Id<Request> asked = Ask(Ann);
        _game.Must(new AnswerRequest(asked, [new("greeting", "Hello.")]));
        Assert.Equal("asks/not-open", _game.Refused(new AnswerRequest(asked, [new("greeting", "Goodbye.")])));
        Assert.Equal("asks/not-open", _game.Refused(new DropRequest(asked)));
        _game.SaveAndLoad();
        Assert.Equal([new Word("Hello.")], Says("greeting"));
        Assert.Empty(_game.Now.OpenRequests());
    }

    [Fact]
    public void WhatWasShownNeverChangesForALateAnswer()
    {
        Id<Request> asked = Ask(Ann);
        _game.Must(new DropRequest(asked));
        Assert.Equal("asks/not-open", _game.Refused(new AnswerRequest(asked, [new("greeting", "Too late.")])));
        Assert.Equal([new Phrase(Line.Of("test/greeting"))], Says("greeting"));
    }

    [Fact]
    public void WithItsWeekOverARequestCloses()
    {
        Ask(Ann);
        Ask(Bob, AskedFor.NextRound);
        AskToDraw();
        EndWeek();
        Assert.Equal(["SplashDealt", "CardDealt"], _game.Now.OpenRequests().Select(request => request.Kind));
        EndWeek();
        Assert.Equal(["SplashDealt"], _game.Now.OpenRequests().Select(request => request.Kind));
        Assert.All(new[] { Ann, Bob }, person => Assert.NotEmpty(Says("greeting", person)));
    }

    [Fact]
    public void WhatIsAskedWhileTheWeekEndsIsForTheNextOne()
    {
        _game.Do(AsksModule.RoundBegins);
        Ask(Ann);
        _game.Do(AsksModule.OldOnesClose);
        Assert.Single(_game.Now.OpenRequests());
    }

    [Fact]
    public void ButtonsGoFirstThenTheOldest()
    {
        Id<Request> ann = Ask(Ann), bob = Ask(Bob), drawn = AskToDraw();
        Assert.Equal([drawn, ann, bob], _game.Now.OpenRequests().Select(request => request.Id));
        Assert.Equal([bob], _game.Now.WaitingFor(Bob).Select(request => request.Id));
    }

    [Fact]
    public void ADrawingThatFailedLeavesNothing()
    {
        Id<Request> drawn = AskToDraw();
        Assert.Equal([new RequestClosed(drawn, "SplashDealt", Ann)], _game.Must(new DropRequest(drawn)));
        Assert.Null(_game.Now.RequestOf(drawn));
    }

    [Fact]
    public void AskedAgainTheOlderOneGoes()
    {
        Id<Request> first = Ask(Ann);
        Assert.Equal(new RequestClosed(first, "CardDealt", Ann), _game.Do(change => change.Ask(Ann, Card, Written))[0]);
        Assert.Equal("asks/not-open", _game.Refused(new AnswerRequest(first, [new("greeting", "Hello.")])));
        Assert.Single(_game.Now.OpenRequests());
    }

    [Fact]
    public void ANumberIsNeverUsedAgain()
    {
        Id<Request> first = Ask(Ann);
        _game.Do(change => change.CloseRequest(first));
        Assert.NotEqual(first, Ask(Ann));
    }

    [Fact]
    public void NoRequestWithoutACompleteStandIn()
    {
        Assert.Throws<ArgumentException>(() => _game.Do(change => change.Ask(Ann, Card, Written.Skip(1).ToSeq())));
        Assert.Throws<ArgumentException>(() => _game.Do(change => change.Ask(Ann, Card, [.. Written.Skip(1), new("background")])));
    }

    /// <summary>With no answers, with bad ones and with late ones: no text is empty, and nothing is left open.</summary>
    [Theory]
    [InlineData("none")]
    [InlineData("bad")]
    [InlineData("late")]
    [InlineData("good")]
    public void AYearWithoutAnEmptyText(string answers)
    {
        List<(Person Who, Id<Request> Asked)> before = [];
        for (int week = 1; week <= 48; week++)
        {
            List<(Person Who, Id<Request> Asked)> now = [.. Enumerable.Range(0, 3).Select(one => new Person(week * 10 + one)).Select(who => (who, Ask(who)))];
            foreach ((_, Id<Request> asked) in answers == "late" ? before : answers == "none" ? [] : now)
            {
                AnswerRequest answer = new(asked, answers == "bad" ? [new("greeting", ""), new("biography", "{}"), new("archetypes", "Clown")] : [new("greeting", "Hello."), new("archetypes", "Joker")]);
                if (answers == "late") Assert.Equal("asks/not-open", _game.Refused(answer));
                else _game.Must(answer);
            }
            EndWeek();
            foreach ((Person who, _) in now)
            {
                Assert.All(Card.Form(), field => Assert.NotEmpty(Says(field.Name, who)));
                Assert.Equal(answers == "good" ? new Word("Hello.") : new Phrase(Line.Of("test/greeting")), Says("greeting", who)[0]);
            }
            Assert.Empty(_game.Now.OpenRequests());
            before = now;
        }
    }
}
