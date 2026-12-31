using Misfits.Asks;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Needs;
using Misfits.Relations;
using Misfits.Stock;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Week;
using Misfits.Work;
using Xunit;

namespace Misfits.Retirement.Tests;

/// <summary>One merc whole, as the module's page tells it, saved and loaded at each stage. The weeks are the game's own.</summary>
public sealed class DaggTests
{
    [Fact]
    public void ACookRetiresIsCalledBackAndRetiresAgain()
    {
        TestGame game = PostGame.New();
        Id<Unit> dagg = game.JoinsPlain(Standing.Merc, "cooking", 17), wife = game.JoinsPlain(Standing.Merc, "lore", 3);
        game.Are(dagg, wife, new() { Status = Status.Friends, Romance = new(RomanceStage.Married, 5) });
        game.WaitUntil(50);
        game.Becomes(dagg, who => who with { Joined = 10, StandingSince = 10 });
        Feed(game);
        Assert.Equal((40, 40), (game.Now.WeeksWithUs(dagg), game.Now.WeeksAsMerc(dagg)));

        game.Must(new Retire(dagg));
        Assert.IsType<WrittenLetter>(game.Now.EpilogueOf(dagg)!.Letter);
        game.Must(new AnswerRequest(game.Asked<EpilogueDealt>(dagg)!.Id, [
            new("job", "brewer"), new("job-most-like-it", "brewer"), new("home", "tavern"), new("zone", "western-kingdom"), new("pose", "celebrate"), new("title", "Dagg Trades His Pan for a Barrel"),
            new("greeting", "Hello!"), new("what-i-do-now", "I brew."), new("farewell", "Bye."),
        ]));
        Epilogue epilogue = game.Now.EpilogueOf(dagg)!;
        Assert.Equal((new Key<NewJob>("brewer"), typeof(LetterFromAi)), (epilogue.Job, epilogue.Letter.GetType()));
        Seq<Fact> told = EndWeek(game);
        Amount wages = told.OfType<WagesPaid>().Single().Gold;
        Assert.Equal((Standing.Retired, 51, wife), (game.Now.Unit(dagg).Standing, game.Now.Week(), game.Now.NewsOfRetirement(51).Leaver!.Remark!.By));

        Assert.True(EndWeek(game).OfType<WagesPaid>().Single().Gold < wages); // in his last week he was paid like everybody
        while (game.Now.Week() < 90) EndWeek(game);
        int beds = game.Now.FreeBeds(Standing.Merc);
        game.Must(new Rehire(dagg));
        Assert.Equal(beds - 1, game.Now.FreeBeds(Standing.Merc));
        told = EndWeek(game);
        Assert.Equal([new UnitJoined(dagg, Standing.Merc, Arrival.Retirement)], told.OfType<UnitJoined>());
        Unit back = game.Now.Unit(dagg);
        Assert.Equal((91, 17, 40 + 1), (back.BackSince, game.Now.LevelOf(dagg), game.Now.WeeksWithUs(dagg)));
        Assert.Equal(wife, game.Now.PartnerOf(dagg));

        while (game.Now.Week() < 107)
        {
            Assert.Equal("retirement/too-early", game.Refused(new Retire(dagg)));
            EndWeek(game);
        }
        game.Must(new Retire(dagg));
        Assert.Equal(epilogue, game.Now.EpilogueOf(dagg));
        Assert.Null(game.Asked<EpilogueDealt>(dagg));
    }

    /// <summary>Whether somebody retired or was dismissed is the same to everybody else's work, wages and learning.</summary>
    [Fact]
    public void WhoIsRetiredCostsNothing()
    {
        TestGame retired = PostGame.New();
        Id<Unit> ann = retired.Veteran();
        Id<Unit>[] others = [.. Enumerable.Range(0, 3).Select(_ => retired.JoinsPlain(Standing.Merc, "athletics", 4))];
        retired.Must(new GiveJob(others[0], Company.Laborer));
        Feed(retired);
        TestGame dismissed = retired.Copy();
        retired.Must(new Retire(ann));
        dismissed.Must(new Dismiss(ann));
        for (int week = 0; week < 6; week++)
        {
            EndWeek(retired);
            EndWeek(dismissed);
            Assert.Equal(dismissed.Now.Everything().Select(dismissed.Now.Held), retired.Now.Everything().Select(retired.Now.Held));
            Assert.All(others, other => Assert.Equal(dismissed.Now.SkillsOf(other)[new("athletics")], retired.Now.SkillsOf(other)[new("athletics")]));
        }
    }

    private static void Feed(TestGame game) => game.Hold([("gold", 1_000_000), .. game.Now.Defs<Good>().Select(good => (good.Key.Name, 100_000.0))]);

    private static Seq<Fact> EndWeek(TestGame game)
    {
        game.SaveAndLoad();
        Seq<Fact> told = game.Must(new EndWeek());
        game.SaveAndLoad();
        return told;
    }
}
