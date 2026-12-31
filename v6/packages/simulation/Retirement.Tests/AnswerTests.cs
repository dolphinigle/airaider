using Misfits.Asks;
using Misfits.Core;
using Misfits.Relations;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Retirement.Tests;

public sealed class AnswerTests
{
    private readonly TestGame _game = PostGame.New();
    private readonly Id<Unit> _ann, _friend;

    public AnswerTests()
    {
        (_ann, _friend) = (_game.Veteran(), _game.Joins(Standing.Merc));
        _game.Are(_ann, _friend, new() { Status = Status.BestFriends });
    }

    private static Reply[] Life => [
        new("job", "dumpling seller"), new("job-most-like-it", "Noodle cook"), new("home", "market"), new("zone", "eastern-empire"), new("pose", "talk"), new("title", "Ann Hangs Up Her Sword for Dumplings"),
        new("greeting", "Hello, all of you!"), new("what-i-do-now", "I sell dumplings in the Eastern Empire."), new("farewell", "Come by and eat."),
    ];

    [Fact]
    public void TheAiThinksOfALife()
    {
        _game.Must(new Retire(_ann));
        EpilogueDealt dealt = Assert.IsType<EpilogueDealt>(_game.Asked<EpilogueDealt>(_ann)!.Dealt);
        Assert.Equal((262, 43, 9, _friend), (dealt.Jobs.Count, dealt.Homes.Count, dealt.Zones.Count, dealt.Speaker!.Unit));
        Assert.DoesNotContain(dealt.Form(), field => field.Name == "memories"); // she has none
        _game.EndAWeek(); // it isn't too late: nobody has opened the paper
        Answer<EpilogueDealt>([.. Life, new("remark", "I will miss her."), new("remark-sounds", "sad")]);
        Assert.Equal(
            new Epilogue(new("noodle-cook"), new("market"), new("eastern-empire"), HomePose.Talk, "Ann Hangs Up Her Sword for Dumplings", new LetterFromAi("Hello, all of you!", "I sell dumplings in the Eastern Empire.", [], "Come by and eat.")) { JobInWords = "dumpling seller" },
            _game.Now.EpilogueOf(_ann));
        Remark remark = _game.Now.NewsOfRetirement(2).Leaver!.Remark!;
        Assert.Equal((_friend, "I will miss her.", new Key<Noise>("sad")), (remark.By, remark.Says, remark.Sounds));
        Assert.Null(_game.Asked<EpilogueDealt>(_ann));
        _game.SaveAndLoad();
        Assert.Equal("dumpling seller", _game.Now.EpilogueOf(_ann)!.JobInWords);
    }

    [Theory]
    [InlineData("home", "a cloud")]
    [InlineData("zone", "orc-horde-of-the-moon")]
    [InlineData("home", "ship")] // the Dragon Throne has no harbour
    [InlineData("farewell", "")]
    public void OfALifeThatIsNotWholeNothingIsTaken(string field, string text)
    {
        _game.Must(new Retire(_ann));
        Epilogue written = _game.Now.EpilogueOf(_ann)!;
        Reply[] life = [.. Life.Select(reply => reply.Field == field ? new Reply(field, text) : reply.Field == "zone" ? new("zone", "dragon-throne") : reply)];
        Answer<EpilogueDealt>([.. life, new("remark", "I will miss her.")]);
        Assert.Equal((written, "I will miss her."), (_game.Now.EpilogueOf(_ann), _game.Now.NewsOfRetirement(2).Leaver!.Remark!.Says));
    }

    [Fact]
    public void AnAnswerForSomebodyWhoStaysIsKeptForTheDayTheyGo()
    {
        _game.Must(new Retire(_ann));
        _game.Must(new Stay(_ann));
        Answer<EpilogueDealt>([.. Life, new("remark", "I will miss her.")]);
        Assert.Equal("dumpling seller", _game.Now.EpilogueOf(_ann)!.JobInWords);
        Assert.Equal(new RetirementNews(), _game.Now.NewsOfRetirement(2));
    }

    [Fact]
    public void WordsOfSomebodyWhoLeftAreNotAnothers()
    {
        Id<Unit> comrade = _game.Joins(Standing.Merc);
        _game.Think(_ann, comrade, 60);
        _game.Must(new Retire(_ann));
        _game.Must(new Dismiss(_friend));
        _game.EndAWeek();
        Answer<EpilogueDealt>(new Reply("remark", "She was my best friend."));
        Assert.Equal((comrade, null), (_game.Now.NewsOfRetirement(2).Leaver!.Remark!.By, _game.Now.NewsOfRetirement(2).Leaver!.Remark!.Says));
    }

    [Fact]
    public void OfAReturnEachPartIsTakenByItself()
    {
        _game.Retires(_ann);
        _game.Must(new Rehire(_ann));
        Said title = _game.Now.NewsOfRetirement(3).Returner!.Title;
        Answer<ReturnDealt>(new Reply("own-words", "Did you keep my pan?"), new Reply("own-words-sounds", "pleased"), new Reply("title", new string('a', 200)));
        Returner told = _game.Now.NewsOfRetirement(3).Returner!;
        Assert.Equal((title, "Did you keep my pan?", new Key<Noise>("pleased"), null), (told.Title, told.OwnWords.Says, told.OwnWords.Sounds, told.Remark!.Says));
    }

    [Fact]
    public void WhenTheWeekOfThePaperIsOverItIsTooLate()
    {
        _game.Retires(_ann);
        Assert.Equal(RequestState.Open, _game.Asked<EpilogueDealt>(_ann)!.State);
        _game.EndAWeek();
        Assert.Null(_game.Asked<EpilogueDealt>(_ann));
    }

    private void Answer<T>(params Reply[] fields) where T : Dealt => _game.Must(new AnswerRequest(_game.Asked<T>(_ann)!.Id, [.. fields]));
}
