using Misfits.Core;
using Misfits.Fort;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Misfits.Work;
using Xunit;
using static Misfits.Factions.Tests.Meeting;

namespace Misfits.Factions.Tests;

/// <summary>What favour is, what it is worth, how it fades and what the steps are called: Factions.md rules 4 to 7, 26, 27.</summary>
public sealed class FavourTests
{
    private static readonly Amount Ten = Amount.Of(10);
    private readonly TestGame _game = Met();

    [Fact]
    public void NothingMovesBeforeWeCanMeetThem()
    {
        TestGame game = Company.New();
        Assert.Empty(game.Do(change => change.AddFavour(Elves, Ten, Test)));
        Assert.Equal(Amount.Zero, game.Now.FavourOf(Elves));
        Assert.False(game.Now.Holds([new LikesUs(Elves, new("neutral"))], Cast.Nobody));
    }

    [Fact]
    public void AnEnvoyMakesTwoForEachWork()
    {
        Assert.Equal(Amount.Of(5), _game.Now.KindOf(Favour.HoldingOf(Elves))!.Gold);
        Id<Unit> envoy = _game.JoinsPlain(Standing.Merc, "negotiation", 5);
        _game.Must(new GiveJob(envoy, new(Embassy, "envoy")));
        for (int tile = 0; tile < _game.Now.Tiles(Embassy); tile++) _game.Must(new Paint(Embassy, tile, new("embassy/elven-woods")));
        Amount work = _game.Now.PlanOf(Embassy)!.Taken;
        foreach (Step step in _game.Now.Run().ToArray()) _game.Do(step);
        Assert.True(work > Amount.Zero);
        Assert.InRange((_game.Now.FavourOf(Elves) - work * 2).Hundredths, -3, 3); // each tile is rounded by itself
    }

    [Theory]
    [InlineData(1_200, 100)]
    [InlineData(1_000, 100)]
    [InlineData(100, 29)]
    [InlineData(71.5, 24.25)]
    [InlineData(40, 19)]
    [InlineData(39.99, 1)]
    [InlineData(20.4, 0.4)]
    [InlineData(20, 0)]
    [InlineData(5, 0)]
    [InlineData(-6, 0)]
    public void TheMoreThereIsTheMoreFades(double favour, double fades)
    {
        _game.Likes(Elves, favour);
        _game.Do(FactionsModule.FavourFades);
        Assert.Equal(Company.Much(favour - fades), _game.Now.FavourOf(Elves));
    }

    [Fact]
    public void TheStepsHaveTheirNames()
    {
        Assert.Equal(11, _game.Now.Steps().Count);
        foreach ((double favour, string step) in new[] { (-10.0, "hostile"), (-9.99, "cold"), (-0.01, "cold"), (0, "neutral"), (10, "acknowledged"), (20, "trusted"), (85, "favour-80"), (5_000, "favour-1000") })
        {
            _game.Likes(Orcs, favour);
            Assert.Equal(step, _game.Now.StepOf(Orcs).Key.Name);
        }
        Assert.Equal("factions/steps/favour-80/orc-horde", _game.Now.NameOf(Orcs, Eighty).Key);
        Assert.Equal("factions/steps/trusted/name", _game.Now.NameOf(Orcs, Trusted).Key);
        Assert.Null(_game.Now.NextStepOf(Orcs));
        _game.Likes(Orcs, 12);
        Assert.Equal(Trusted, _game.Now.NextStepOf(Orcs)!.Key);
    }

    [Fact]
    public void AFeelingHoldsUpwardsAndAGrudgeDoesNot()
    {
        _game.Likes(Orcs, 170);
        Assert.True(Holds(Trusted));
        Assert.False(Holds(new("favour-320")));
        Assert.True(_game.Now.Holds([new SomebodyLikesUs(Trusted)], Cast.Nobody));
        Assert.False(_game.Now.Holds([new SomebodyLikesUs(new("favour-320"))], Cast.Nobody));
        Assert.False(_game.Now.Holds([new FactionsAreAtOdds()], Cast.Nobody));
        _game.Likes(Orcs, -20);
        Assert.True(Holds(new("hostile")));
        Assert.False(Holds(new("cold")));
        Assert.False(Holds(Acknowledged));

        bool Holds(Key<FavourStep> step) => _game.Now.Holds([new LikesUs(Orcs, step)], Cast.Nobody);
    }

    [Fact]
    public void EachStepIsToldOnce()
    {
        _game.Likes(Elves, 25);
        Seq<Fact> told = _game.Do(FactionsModule.LooksAtThem);
        Assert.Equal(new StepReached(Elves, Trusted), told.OfType<StepReached>().Single());
        Assert.Equal(new FirstReady(Elves, new(FirstKind.Quest)), told.OfType<FirstReady>().Single());
        _game.Likes(Elves, 5);
        Assert.Equal(new WorkStopped(Elves), Told().Single());
        Assert.Empty(Told());
        _game.Likes(Elves, 25);
        Assert.Equal(new WorkAgain(Elves), Told().Single());
        Assert.Empty(Told());
        _game.Likes(Elves, 45);
        Assert.Equal(new StepReached(Elves, Forty), Told().Single());
    }

    [Fact]
    public void ADebtIsAnEventOnceAndThenSmallNews()
    {
        MayCollect collects = new(Orcs);
        _game.Likes(Orcs, -10);
        Assert.Equal(new FirstReady(Orcs, new(FirstKind.MayRaid)), Told().Single());
        Assert.False(_game.Now.Holds([collects], Cast.Nobody));
        _game.Do(change => change.GiveFirst(Orcs, new(FirstKind.MayRaid)));
        Assert.True(_game.Now.Holds([collects], Cast.Nobody));
        _game.Likes(Orcs, -9);
        Assert.Equal(new DebtSettled(Orcs), Told().Single());
        Assert.False(_game.Now.Holds([collects], Cast.Nobody));
        _game.Likes(Orcs, -12);
        Assert.Equal(new InDebtAgain(Orcs), Told().Single());
        Assert.True(_game.Now.Holds([collects], Cast.Nobody));
    }

    [Fact]
    public void FavourMayGoBelowNothing()
    {
        _game.Do(change => change.AddFavour(Orcs, -Ten, Test));
        Assert.Equal(-Ten, _game.Now.FavourOf(Orcs));
        _game.SaveAndLoad();
        Assert.Equal(-Ten, _game.Now.FavourOf(Orcs));
    }

    [Fact]
    public void TheFirstEnvoyIsOfMostOfOurPeople()
    {
        foreach (string people in new[] { "orc", "elf", "elf" }) _game.Becomes(_game.Joins(Standing.Merc), who => who with { People = new(people) });
        Assert.True(_game.Now.Holds([new SendsFirstEnvoy(Elves)], Cast.Nobody));
        Assert.False(_game.Now.Holds([new SendsFirstEnvoy(Orcs)], Cast.Nobody));
    }

    private Seq<Fact> Told() => _game.Do(FactionsModule.LooksAtThem);
}
