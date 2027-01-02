using Misfits.Core;
using Misfits.Fort;
using Misfits.Modules;
using Misfits.Prestige;
using Misfits.Records;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.NewGame.Tests;

/// <summary>What the next company has from the ones before (docs/design/v6-modules/NewGame.md).</summary>
public sealed class KeptTests
{
    private static readonly Key<Goal> Goal = new("a-bigger-company");
    private static readonly Key<Decoration> Chair = new("reading-chair");
    private static readonly Key<OwnText> Title = new("title");
    private readonly TestGame _game = new(GameModules.All());

    [Fact]
    public void WhatTheProfileRemembersByNameComesBack()
    {
        string step = _game.Now.Def(Goal).Steps[1].Name;
        PlayedBefore before = Kept.Of(_game.Now, [Kept.NameOf(new StepDone(Goal, step)), "epithets/against-the-odds", Kept.NameOf(new DecorationWon(Chair))], null);
        Assert.Equal([new GoalSteps(Goal, [step])], before.Goals);
        Assert.Equal(1, before.Epithets);
        Assert.Equal([Chair], before.Decorations);
    }

    [Fact]
    public void WhatThisBuildNoLongerKnowsIsPassedOver()
    {
        PlayedBefore before = Kept.Of(_game.Now, ["goals/a-goal-of-old/a-step", "goals/a-bigger-company/a-step-of-old", "epithets/of-old", "decorations/of-old", "goods/bread"], new("", "", "an-archetype-of-old", null, null, null, new Dictionary<string, string> { ["a-text-of-old"] = "Once" }));
        Assert.Equal((0, 0, 0), (before.Goals.Count, before.Epithets, before.Decorations.Count));
        Assert.Null(before.LastSelf.Archetype);
        Assert.Null(before.LastSelf.Name);
        Assert.Empty(before.LastSelf.Texts);
    }

    /// <summary>Once the ladder has opened it, every later company has it from the first day (D-1103 point 4711).</summary>
    [Fact]
    public void TheLoveInterestStaysOpen()
    {
        Rung opens = _game.Now.Rungs().Single(rung => rung.OpensCourting);
        string name = Kept.NameOf(_game.Now, new RungReached(opens.Key, IsWaiting: false))!;
        Assert.Null(Kept.NameOf(_game.Now, new RungReached(_game.Now.Rungs()[0].Key, IsWaiting: false)));
        Assert.Equal((false, true), (Begun([]).Now.MayCourt(), Begun([name]).Now.MayCourt()));

        static TestGame Begun(string[] names)
        {
            TestGame game = new(GameModules.All());
            game.Must(new NewCompany(Kept.Of(game.Now, names, null)));
            game.Must(new Begin());
            game.SaveAndLoad();
            return game;
        }
    }

    [Fact]
    public void WhoThePlayerMadeIsOfferedAgain()
    {
        _game.Must(new NewCompany(YoungCompany.OneGoal));
        _game.Must(new TakeYourself(IsMade: true));
        _game.Must(new DescribeYourself(_game.Now.SaidOfYou() with { Name = new("Ada", "Ferrow"), Texts = _game.Now.SaidOfYou().Texts.Add(Title, "Marshal") }));
        Key<Archetype> spoke = _game.Now.Unit(_game.Now.You()).Archetypes[0];
        LastSelf last = LastSelf.Of(_game.Now);
        Assert.Equal(("Ada", "Ferrow", spoke.Name, "Marshal"), (last.Given, last.Family, last.Archetype, last.Texts["title"]));

        TestGame next = new(GameModules.All());
        next.Must(new NewCompany(Kept.Of(next.Now, [], last) with { HasDoneAGoal = true }));
        next.Must(new TakeYourself(IsMade: true));
        Assert.Equal("Ada", next.Now.Unit(next.Now.You()).Name.Given);
        Assert.Equal("Marshal", next.Now.SaidOfYou().Texts[Title]);
    }

    [Fact]
    public void OfSomebodyTheDiceBroughtOnlyWhatWasSaidIsKept()
    {
        _game.Must(new NewCompany(YoungCompany.OneGoal));
        _game.Must(new DealYourName());
        LastSelf last = LastSelf.Of(_game.Now);
        Assert.Equal(("", null), (last.Given, last.Archetype));
    }
}
