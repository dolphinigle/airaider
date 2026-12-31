using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class CastingTests
{
    private static readonly Role<Id<Unit>> A = LanguageModule.A, B = LanguageModule.B;
    private readonly Game _game = new(new LanguageModule());

    [Fact]
    public void EverybodyWhoCouldStandThereIsFound()
    {
        Assert.Equal([Game.Ann, Game.Ben], _game.Reading.Casts([new HasSkill(A, "cooking")], Cast.Nobody, A).Select(cast => cast.Who(A)));
        Assert.Empty(_game.Reading.Casts([new HasSkill(A, "cooking"), new HasSkill(A, "smithing")], Cast.Nobody, A));
        Assert.Equal(3, _game.Reading.Casts([], Cast.Nobody, A).Count());
    }

    [Fact]
    public void TwoPeopleAreFoundTogetherAndNobodyStandsTwice()
    {
        IEnumerable<(Id<Unit>, Id<Unit>)> found = _game.Reading.Casts([new HasSkill(B, "cooking"), new AreBefore(A, B)], Cast.Nobody, A, B).Select(cast => (cast.Who(A), cast.Who(B)));
        Assert.Equal([(Game.Ann, Game.Ben)], found);
        Assert.Equal(6, _game.Reading.Casts([], Cast.Nobody, A, B).Count());
    }

    [Fact]
    public void WhoIsAlreadyThereStays() =>
        Assert.Equal([Game.Cid], _game.Reading.Casts([new Not(new HasSkill(B, "cooking"))], Cast.Nobody.With(A, Game.Ben), A, B).Select(cast => cast.Who(B)));

    [Fact]
    public void OneOfTheseAndNotThat()
    {
        Condition smithOrRich = new AnyOf([new HasSkill(A, "smithing"), new IsRich()]);
        Assert.Equal([Game.Cid], Found(smithOrRich));
        Assert.Equal([Game.Ann, Game.Ben], Found(new Not(smithOrRich)));
        _game.Must(new EarnGold(100));
        Assert.Equal([Game.Ann, Game.Ben, Game.Cid], Found(smithOrRich));

        IEnumerable<Id<Unit>> Found(Condition condition) => _game.Reading.Casts([condition], Cast.Nobody, A).Select(cast => cast.Who(A));
    }

    [Fact]
    public void AFactThatWasToldSaysWhoItWas()
    {
        Condition passed = new Told(nameof(DeedDone), [new("Unit", Comparison.StandsAt, A), new("Passed", Comparison.Same, true), new("Foes", Comparison.AtLeast, 3)]);
        Seq<Condition> cooksDeed = [passed, new HasSkill(A, "cooking")];
        Assert.True(_game.Reading.Holds(cooksDeed, Cast.Of(new DeedDone(Game.Ann, "cooking", 3, true))));
        Assert.Equal(Game.Ann, _game.Reading.Casts(cooksDeed, Cast.Of(new DeedDone(Game.Ann, "cooking", 4, true))).Single().Who(A));
        Assert.False(_game.Reading.Holds(cooksDeed, Cast.Of(new DeedDone(Game.Ann, "cooking", 2, true))));
        Assert.False(_game.Reading.Holds(cooksDeed, Cast.Of(new DeedDone(Game.Ann, "cooking", 3, false))));
        Assert.False(_game.Reading.Holds(cooksDeed, Cast.Of(new DeedDone(Game.Cid, "smithing", 3, true))));
        Assert.False(_game.Reading.Holds(cooksDeed, Cast.Of(new DeedDone(Game.Ann, "cooking", 3, true)).With(A, Game.Ben)));
        Assert.False(_game.Reading.Holds(cooksDeed, Cast.Of(new UnitLeft(Game.Ann))));
        Assert.False(_game.Reading.Holds(cooksDeed, Cast.Nobody));
    }

    [Fact]
    public void SomebodyWhoIsNotOnTheSheetIsAMistakeAndNotAnAnswer() =>
        Assert.Contains("not on the cast sheet", Assert.Throws<InvalidOperationException>(() => _game.Reading.Holds([new HasSkill(B, "cooking")], Cast.Nobody)).Message);

    [Fact]
    public void EffectsHappenInTheirOrderToWhoeverStandsThere()
    {
        Result result = _game.Must(new Happen([new GiveGold(5), new SendAway(A)], Game.Ann));
        Assert.Equal([new Paid("event", 5), new UnitLeft(Game.Ann)], result.Facts);
        Assert.Null(_game.Reading.Row(UnitsModule.Units, Game.Ann));
    }

    [Fact]
    public void AChoiceSaysWhatItCosts() => Assert.Equal(new(new("gold"), Amount.Of(3)), _game.Reading.Choices("bread").Single().Cost.Pays.Single());
}
