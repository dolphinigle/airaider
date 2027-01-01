using System.Text.Json;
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
    public void AnyOfSeveralFactsSaysWhoItWas()
    {
        Condition cooked = Did("cooking"), forged = Did("smithing");
        Cast told = Cast.Of(new DeedDone(Game.Cid, "smithing", 1, true));
        Assert.Equal(Game.Cid, _game.Reading.WhoeverFits([new AnyOf([cooked, forged])], told).Single().Who(A));
        Assert.Empty(_game.Reading.WhoeverFits([new AnyOf([cooked, forged]), new HasSkill(A, "cooking")], told));
        Assert.Empty(_game.Reading.WhoeverFits([new AnyOf([cooked, Did("mining")])], told));

        static Condition Did(string skill) => new Told(nameof(DeedDone), [new("Unit", Comparison.StandsAt, A), new("Skill", Comparison.Same, skill)]);
    }

    [Fact]
    public void WhoeverIsSpokenOfIsLookedFor()
    {
        Assert.Equal([Game.Ann, Game.Ben], _game.Reading.WhoeverFits([new HasSkill(A, "cooking")], Cast.Nobody).Select(cast => cast.Who(A)));
        Condition did = new Told(nameof(DeedDone), [new("Unit", Comparison.StandsAt, A)]);
        // Whom the fact names is nobody else.
        Assert.Equal(Game.Ann, _game.Reading.WhoeverFits([did, new HasSkill(A, "cooking")], Cast.Of(new DeedDone(Game.Ann, "cooking", 1, true))).Single().Who(A));
        Assert.Empty(_game.Reading.WhoeverFits([did, new HasSkill(A, "cooking")], Cast.Of(new DeedDone(Game.Cid, "smithing", 1, true))));
    }

    [Fact]
    public void ConditionsSayWhichFactsTheyWaitFor()
    {
        Condition did = new Told(nameof(DeedDone), []), left = new Told(nameof(UnitLeft), []);
        Seq<Condition> either = [new AnyOf([did, left])], orRich = [new AnyOf([did, new IsRich()])];
        Assert.Equal([nameof(DeedDone), nameof(UnitLeft)], either.AwaitedFacts());
        Assert.Equal([nameof(DeedDone)], orRich.AwaitedFacts());
        Assert.Equal((true, false, false), (either.NeedAFact(), orRich.NeedAFact(), new Seq<Condition>([new IsRich()]).NeedAFact()));
    }

    [Theory]
    [InlineData("""{"deed.passed":true}""", true)]
    [InlineData("""{"deed.foes":{"atLeast":4}}""", false)]
    [InlineData("""{"deed.unit":"A","deed.skill":"cooking"}""", true)]
    [InlineData("""{"with":{"isThere":true}}""", true)]
    [InlineData("""{"with":{"isThere":false}}""", false)]
    [InlineData("""{"with":{"isA":"Number"}}""", true)]
    [InlineData("""{"with":{"isA":"Percentage"}}""", false)]
    [InlineData("""{"with":{"isA":"Number","amount":100}}""", true)]
    [InlineData("""{"with":{"isA":"Number","amount":200}}""", false)]
    [InlineData("""{"before":{"some":{"passed":false,"foes":{"atLeast":5}}}}""", true)]
    [InlineData("""{"before":{"some":{"passed":true,"foes":{"atLeast":5}}}}""", false)]
    public void AFactCanBeAskedAboutWhatLiesInItsFields(string asked, bool isSo)
    {
        string written = $$"""{"Told":{"fact":"DeedPraised",{{asked[1..]}}}""";
        Condition praised = JsonSerializer.Deserialize<Condition>(written, _game.Rules.Form)!;
        Assert.Equal(written, JsonSerializer.Serialize(praised, _game.Rules.Form));
        Assert.Equal(isSo, _game.Reading.Holds([praised], Cast.Of(new DeedPraised(new(Game.Ann, "cooking", 3, true), new Number(Amount.Of(1)), [new(Game.Ann, "smithing", 1, true), new(Game.Ann, "cooking", 5, false)]))));
    }

    [Theory]
    [InlineData("""{"deed.colour":1}""", "no field 'deed.colour'")]
    [InlineData("""{"with":{"isA":"DeedDone"}}""", "no Said called 'DeedDone'")]
    [InlineData("""{"deed":{"some":{"foes":1}}}""", "is no list")]
    [InlineData("""{"before":{"some":{"unit":"A"}}}""", "a role stands only for a field")]
    public void AQuestionThatMakesNoSenseIsRefused(string asked, string says) =>
        Assert.Contains(says, Assert.Throws<JsonException>(() => JsonSerializer.Deserialize<Condition>($$"""{"Told":{"fact":"DeedPraised",{{asked[1..]}}}""", _game.Rules.Form)).Message);

    [Fact]
    public void WhatLiesInNothingIsNothing()
    {
        Cast bareHanded = Cast.Of(new DeedPraised(new(Game.Ann, "cooking", 3, true), With: null, []));
        Assert.True(_game.Reading.Holds([new Told(nameof(DeedPraised), [new("With", Comparison.IsThere, false)])], bareHanded));
        Assert.False(_game.Reading.Holds([new Told(nameof(DeedPraised), [new("With", Comparison.IsA, typeof(Number))])], bareHanded));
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
