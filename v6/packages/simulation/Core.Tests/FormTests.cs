using System.Text.Json;
using Misfits.Core.Tests.World;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class FormTests
{
    private static readonly Role<Id<Unit>> A = LanguageModule.A;
    private readonly Game _game = new(new LanguageModule());

    private sealed record Row(Key<BuildingDef> Key, Amount Price, Share Rate, Comparison Is, Seq<string> Needs, Id<Unit> Who)
    {
        public Cost Cost { get; init; } = Cost.Nothing;
        public string? About { get; init; }
    }

    [Fact]
    public void ARowOfContentIsReadAndWrittenTheSameAgain()
    {
        const string Written = """{"key":"kitchen","price":1500,"rate":14860,"is":"at-least","needs":["farm"],"who":3,"cost":{"pays":{"gold":1500,"wood":421},"holds":{"prestige":1000}},"about":null}""";
        Row row = Read<Row>(Written);
        Assert.Equal(new(Game.KitchenDef, Amount.Of(15), new(14_860), Comparison.AtLeast, ["farm"], Game.Ann)
        {
            Cost = new() { Pays = [new(new("gold"), Amount.Of(15)), new(new("wood"), new(421))], Holds = [new(new("prestige"), Amount.Of(10))] },
        }, row);
        Assert.Equal(Written, Write(row));
    }

    [Fact]
    public void TheWordsOfTheLanguagesAreReadAndWrittenTheSameAgain()
    {
        const string Written = """
            [{"HasSkill":{"who":"A","skill":"cooking"}},{"AnyOf":{"these":[{"IsRich":{}},{"Not":{"that":{"HasSkill":{"who":"B","skill":"smithing"}}}}]}},{"Told":{"fact":"DeedDone","unit":"A","skill":"cooking","foes":{"atLeast":3},"passed":true}}]
            """;
        Seq<Condition> all = Read<Seq<Condition>>(Written);
        Assert.Equal(
            [
                new HasSkill(A, "cooking"), new AnyOf([new IsRich(), new Not(new HasSkill(LanguageModule.B, "smithing"))]),
                new Told("DeedDone", [new("Unit", Comparison.StandsAt, A), new("Skill", Comparison.Same, "cooking"), new("Foes", Comparison.AtLeast, 3), new("Passed", Comparison.Same, true)]),
            ],
            all);
        Assert.Equal(Written.Trim(), Write(all));
        Assert.True(_game.Reading.Holds([all[0], all[2]], Cast.Of(new DeedDone(Game.Ann, "cooking", 3, true))));
    }

    [Fact]
    public void ATraitsBonusesAndAnEventsGiftsAreReadAndDone()
    {
        Assert.Equal(new BonusRow("UnitWork") { Of = "kitchen", Share = Share.Percent(10) }, Read<BonusRow>("""{"stat":"UnitWork","of":"kitchen","share":10000}"""));
        _game.Must(new Happen(Read<Seq<Effect>>("""[{"GiveGold":{"pieces":5}},{"SendAway":{"who":"A"}}]"""), Game.Ann));
        Assert.Equal(5, _game.Reading.Of(FortModule.Gold).Pieces);
    }

    [Fact]
    public void ALineKeepsWhatGoesIntoIt()
    {
        Line line = Line.Of("work/full", ("room", Line.Of("kitchen.name")), ("name", "Änn"), ("seats", Amount.Of(2)), ("share", Share.Percent(3)));
        Assert.Contains("Änn", Write(line));
        Assert.Equal(line, Read<Line>(Write(line)));
    }

    [Theory]
    [InlineData("1", 2)]
    [InlineData("3.5", 7)]
    [InlineData("5", 10)]
    public void StarsAreReadAndWrittenInHalves(string written, int halves)
    {
        Assert.Equal(new Star(halves), Read<Star>(written));
        Assert.Equal(written, Write(new Star(halves)));
    }

    [Theory]
    [InlineData("0")]
    [InlineData("0.5")]
    [InlineData("3.25")]
    [InlineData("5.5")]
    [InlineData("6")]
    [InlineData("\"3\"")]
    public void ThereAreFiveStarsInHalvesAndNoOthers(string written) => Assert.Throws<JsonException>(() => Read<Star>(written));

    [Fact]
    public void AModuleBringsALanguageAndAnotherAddsToIt()
    {
        Rules rules = new(ContentFiles.None, new ToolModule(), new HammerModule());
        const string Written = """[{"Cuts":{}},{"Drives":{"nails":3}}]""";
        Seq<Tool>? read = JsonSerializer.Deserialize<Seq<Tool>>(Written, rules.Form);
        Assert.Equal([new Cuts(), new Drives(3)], read!);
        Assert.Equal(Written, JsonSerializer.Serialize(read, rules.Form));
        Assert.Contains("no Tool called 'Drives'", Assert.Throws<JsonException>(() => JsonSerializer.Deserialize<Seq<Tool>>(Written, new Rules(ContentFiles.None, new ToolModule()).Form)).Message);
    }

    private abstract record Tool;
    private sealed record Cuts : Tool;
    private sealed record Drives(int Nails) : Tool;

    private sealed class ToolModule : Module
    {
        public override void Add(Registry to)
        {
            to.Language<Tool>();
            to.Says<Cuts>();
        }
    }

    private sealed class HammerModule : Module
    {
        public override void Add(Registry to) => to.Says<Drives>();
    }

    [Theory]
    [InlineData("""[{"HasSkil":{"who":"A","skill":"cooking"}}]""", "no Condition called 'HasSkil'")]
    [InlineData("""[{"GiveGold":{"pieces":1}}]""", "no Condition called 'GiveGold'")]
    [InlineData("""[{"HasSkill":{"who":"A"}}]""", "skill")]
    [InlineData("""[{"HasSkill":{"who":"A","skill":"cooking","levl":3}}]""", "levl")]
    [InlineData("""[{"HasSkill":{"who":"A","skill":null}}]""", "skill")]
    [InlineData("""[{"HasSkill":{"who":"Ann","skill":"cooking"}}]""", "Nobody stands at 'Ann'")]
    [InlineData("""[{"IsRich":{},"Not":{"that":{"IsRich":{}}}}]""", "Two kinds in one")]
    [InlineData("""[{"Told":{"fact":"DeedDon"}}]""", "no fact called 'DeedDon'")]
    [InlineData("""[{"Told":{"fact":"DeedDone","passt":true}}]""", "no field 'passt'")]
    [InlineData("""[{"Told":{"fact":"DeedDone","foes":"many"}}]""", "")]
    [InlineData("""[{"Told":{"fact":"DeedDone","unit":"C"}}]""", "")]
    public void AMistakeIsFoundWhenItIsRead(string written, string says) => Assert.Contains(says, Assert.Throws<JsonException>(() => Read<Seq<Condition>>(written)).Message);

    private T Read<T>(string written) => JsonSerializer.Deserialize<T>(written, _game.Rules.Form)!;
    private string Write<T>(T value) => JsonSerializer.Serialize(value, _game.Rules.Form);
}
