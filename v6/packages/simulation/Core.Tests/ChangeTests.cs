using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class ChangeTests
{
    private readonly Game _game = new();

    [Fact]
    public void ARefusalGivesItsReasonAndChangesNothing()
    {
        GameState before = _game.State;
        Assert.Equal(Refusal.Because("work/no-skill", ("skill", "smithing")), _game.Do(new GiveJob(Game.Ann, Game.Smithy)).Refused);
        Assert.Same(before, _game.State);
    }

    [Fact]
    public void AHigherSystemCanForbidALowerOnesCommand()
    {
        _game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        Assert.Equal("work/still-used", _game.Do(new Demolish(Game.Kitchen)).Refused?.Why.Key);
        _game.Must(new Dismiss(Game.Ann));
        _game.Must(new Demolish(Game.Kitchen));
    }

    [Fact]
    public void WhoeverHearsAFactClearsItsOwnRowsAndAnOldStateStaysAsItWas()
    {
        _game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        GameState before = _game.State;
        _game.Must(new Dismiss(Game.Ann));
        Assert.Null(_game.Reading.Row(WorkModule.Jobs, Game.Ann));
        Assert.NotNull(_game.Rules.Read(before).Row(WorkModule.Jobs, Game.Ann));
        Assert.NotNull(_game.Rules.Read(before).Row(UnitsModule.Units, Game.Ann));
    }

    [Fact]
    public void WhoeverHearsEveryFactHearsEachOnceAndAfterThoseWhoWaitForItsKind()
    {
        Listener listener = new();
        Game game = new(listener);
        game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        listener.Heard.Clear();
        Result result = game.Must(new Dismiss(Game.Ann));
        Assert.Equal(result.Facts, listener.Heard.Select(one => one.Fact));
        // Work has let go of her by then.
        Assert.False(Assert.Single(listener.Heard, one => one.Fact is UnitLeft).HasJob);
    }

    private sealed class Listener : Module
    {
        public List<(Fact Fact, bool HasJob)> Heard { get; } = [];
        public override void Add(Registry to) => to.HearEvery((change, fact) => Heard.Add((fact, change.Now.Row(WorkModule.Jobs, Game.Ann) is not null)));
    }

    [Fact]
    public void ANumberIsNeverGivenTwice()
    {
        _game.Must(new Dismiss(Game.Cid));
        _game.Must(new Hire("Dan", "cooking", 1));
        Assert.Null(_game.Reading.Row(UnitsModule.Units, Game.Cid));
        Assert.NotNull(_game.Reading.Row(UnitsModule.Units, new Id<Unit>(Game.Cid.Number + 1)));
    }

    [Fact]
    public void ChoicesComeFromEverySystemEachWithItsReason()
    {
        Assert.Equal(
            [new(new Dismiss(Game.Ann), Cost.Nothing, null), new(new GiveJob(Game.Ann, Game.Kitchen), Cost.Nothing, null),
                new(new GiveJob(Game.Ann, Game.Smithy), Cost.Nothing, Refusal.Because("work/no-skill", ("skill", "smithing")))],
            _game.Reading.Choices(Game.Ann));
    }

    [Fact]
    public void TwoCommandsInOneHappenBothOrNeither()
    {
        GameState poor = _game.State;
        Assert.Equal("fort/too-poor", _game.Do(new Build(Game.KitchenDef)).Refused?.Why.Key);
        Assert.Equal("fort/too-poor", _game.Do(new EarnAndBuild(Game.KitchenDef, FortModule.Price - 1)).Refused?.Why.Key);
        Assert.Equal("fort/nothing-to-earn", _game.Do(new EarnAndBuild(Game.KitchenDef, 0)).Refused?.Why.Key);
        Assert.Same(poor, _game.State);
        _game.Must(new EarnAndBuild(Game.KitchenDef, FortModule.Price));
        Assert.Equal(3, _game.Reading.Of(FortModule.Rooms).Count);
        Assert.Equal(0, _game.Reading.Of(FortModule.Gold).Pieces);
    }

    [Fact]
    public void AGoalClosesInTheStepThatMadeItTrueAndOnlyOnce()
    {
        _game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        Assert.DoesNotContain(_game.Must(new EndWeek()).Facts, fact => fact is GoalReached);
        _game.Must(new GiveJob(Game.Cid, Game.Smithy));
        Seq<Fact> facts = _game.Must(new EndWeek()).Facts;
        Assert.Equal([new Made(Game.Kitchen, "bread", 6), new Made(Game.Smithy, "nails", 5), new GoalReached("two-goods"), new CoverCame(2)], facts);
        _game.Must(new EndWeek());
        Assert.Equal(1, _game.Reading.Of(WeekModule.Goals).Reached["two-goods"]);
    }

    [Fact]
    public void TheSameWeekFromTheSameStateIsTheSame()
    {
        _game.Must(new GiveJob(Game.Ann, Game.Kitchen));
        Reading again = _game.Rules.Read(_game.State);
        Seq<Fact> first = _game.Must(new EndWeek()).Facts, second = _game.Rules.Apply(again, new EndWeek()).Facts;
        Assert.Equal(first, second);
        Assert.Equal(_game.Reading.Row(WeekModule.Covers, 1), again.Row(WeekModule.Covers, 1));
    }
}
