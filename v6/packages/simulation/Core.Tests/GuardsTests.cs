using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

/// <summary>What a mistake in a module runs into, at once and by its name, instead of a game that is quietly wrong.</summary>
public sealed class GuardsTests
{
    private sealed record Break : Command;
    private sealed record Echo : Fact;
    private sealed record Unknown : Fact;
    private sealed record View(int Number, List<int> Rows);

    [Fact]
    public void AValueThatNeedsItself()
    {
        Derived<int, int>? self = null;
        self = new("round", (reading, key) => reading.Get(self!, key) + 1);
        Reading reading = new Game().Reading;
        Assert.Contains("'round' of 1 needs itself", Assert.Throws<InvalidOperationException>(() => reading.Get(self, 1)).Message);
        Assert.Contains("needs itself", Assert.Throws<InvalidOperationException>(() => reading.Get(self, 1)).Message);
    }

    [Fact]
    public void AListThatCannotBeCompared()
    {
        Assert.Throws<ArgumentException>(() => new Derived<int, int[]>("array", (_, _) => []));
        Assert.Throws<ArgumentException>(() => new Derived<int, IEnumerable<int>>("lazy", (_, _) => []));
        Assert.Throws<ArgumentException>(() => new Derived<int, View>("a list inside a view", (_, _) => new(1, [])));
        Assert.Throws<ArgumentException>(() => new Derived<int, Seq<View>>("deeper", (_, _) => []));
        _ = new Derived<int, (Key<View>, Id<View>)>("what only points at one", (_, _) => default);
    }

    [Fact]
    public void AValueThatCarriesOutACommand()
    {
        Game game = new();
        Derived<int, int> sly = new("sly", (reading, _) => game.Rules.Apply(reading, new EarnGold(1)).Facts.Count);
        Assert.Contains("in the middle of", Assert.Throws<InvalidOperationException>(() => game.Reading.Get(sly, 0)).Message);
    }

    [Fact]
    public void ACommandInsideACommand()
    {
        Game? game = null;
        game = new(new Breaking(change => game!.Rules.Apply(change.Now, new EarnGold(1))));
        Fails(game, "in the middle of");
    }

    [Fact]
    public void FactsWithoutEnd() => Fails(new(new Breaking(change => change.Tell(new Echo()), (change, _) => change.Tell(new Echo()))), "without end");

    [Fact]
    public void AStepBegunByWhoeverHearsAFact() =>
        Fails(new(new Breaking(change => change.Tell(new Echo()), (change, _) => change.Step(new("sly", _ => { })))), "can't begin");

    [Fact]
    public void AStepInsideAnUnseenPart() => Fails(new(new Breaking(change => change.Unseen(unseen => unseen.Step(new("sly", _ => { }))))), "can't begin");

    [Fact]
    public void DiceInAStepThatDoesNotSaySo() => Fails(new(new Breaking(change => change.Dice("sly").Below(6))), "doesn't say it throws");

    [Fact]
    public void DiceAfterAnUnseenPart() => Fails(new(new Breaking(change =>
    {
        change.Unseen(_ => { });
        change.Dice("sly").Below(6);
    })), "doesn't say it throws");

    [Fact]
    public void AFactNobodyAdded() => Fails(new(new Breaking(change => change.Tell(new Unknown()))), "No module has added the fact Unknown");

    [Fact]
    public void APartNobodyAdded() => Fails(new(new Breaking(change => change.Set(new Pen<string>("lost", 1, "a"), "b"))), "No module has added the part 'lost'");

    [Fact]
    public void TwoThingsWithOneName()
    {
        Assert.Contains("Two things are called UnitLeft", Assert.Throws<InvalidOperationException>(() => new Game(new UnitsAgain())).Message);
        Assert.Contains("Two parts are called 'units'", Assert.Throws<InvalidOperationException>(() => new Game(new PartAgain())).Message);
    }

    [Fact]
    public void AModuleThatHearsOfWhatStandsAboveIt() =>
        Assert.Contains("No module below tells the fact Made", Assert.Throws<InvalidOperationException>(() => new Rules(ContentFiles.None, new HearsUpwards())).Message);

    [Fact]
    public void AnEstimateAskedForByTheGameItself()
    {
        Game game = new();
        Derived<int, int> chance = Derived.Estimate<int, int>("chance", (_, dice, run) => dice("fight", run).Below(1000));
        Assert.Contains("only the session", Assert.Throws<InvalidOperationException>(() => game.Reading.Get(chance, 1)).Message);

        Reading beside = game.Rules.ReadBeside(game.State);
        Assert.Contains("only the session", Assert.Throws<InvalidOperationException>(() => beside.If(new EarnGold(1), after => after.Now.Get(chance, 1))).Message);
        Assert.Equal(beside.Get(chance, 1), game.Rules.ReadBeside(game.State).Get(chance, 1));
        Assert.NotEqual(beside.Get(chance, 1), beside.Get(chance, 2));
        Assert.NotEqual(beside.Get(chance, 1), new Dice(0, "fight", [1]).Below(1000));
    }

    /// <summary>Whatever went wrong half way, the game is as it was and can go on.</summary>
    private static void Fails(Game game, string says)
    {
        GameState before = game.State;
        Assert.Contains(says, Assert.Throws<InvalidOperationException>(() => game.Do(new Break())).Message);
        Assert.Same(before, game.State);
        game.Must(new EarnGold(1));
    }

    private sealed class Breaking(Action<Change> run, Action<Change, Echo>? hear = null) : Module
    {
        public override void Add(Registry to)
        {
            to.Fact<Echo>();
            to.Command<Break>((_, _) => null, (change, _) =>
            {
                change.NewId<Unit>();
                run(change);
            });
            if (hear is not null) to.Hear(hear);
        }
    }

    private sealed class UnitsAgain : Module { public override void Add(Registry to) => to.Fact<UnitLeft>(); }
    private sealed class PartAgain : Module { public override void Add(Registry to) => to.Part(new Pen<string>("units", 1, "").Part); }
    private sealed class HearsUpwards : Module { public override void Add(Registry to) => to.Hear<Made>((_, _) => { }); }
}
