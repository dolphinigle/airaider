using System.Text;
using Xunit;

namespace Misfits.Core.Tests;

public sealed class ContentTests
{
    private const string Goods = """
        [
          {"key": "bread", "tier": 1},
          {"key": "salt-scrub", "tier": 2}
        ]
        """;
    private const string Shops = """
        {"key": "bakery", "sells": ["bread"], "gives": [{"stat": "Growth"}, {"stat": "Value", "of": "bread", "plus": 100}]}
        {"key": "bath/house", "sells": ["salt-scrub", "bread"], "swaps": {"bread": "salt-scrub"}}
        """;
    private const string Balance = """
        {
          "shop/goods/bread": {"price": 150},
          "shop/goods/salt-scrub": {"price": 900}
        }
        """;

    private sealed record Good(Key<Good> Key, int Tier, [property: FromBalance] Amount Price) : IRow<Good>;

    private sealed record Shop(Key<Shop> Key, Seq<Key<Good>> Sells) : IRow<Shop>
    {
        public Seq<BonusRow> Gives { get; init; } = [];
        public System.Collections.Immutable.ImmutableSortedDictionary<Key<Good>, Key<Good>> Swaps { get; init; } = System.Collections.Immutable.ImmutableSortedDictionary<Key<Good>, Key<Good>>.Empty;
    }

    private sealed record ShopNumbers(Key<ShopNumbers> Key, int OpensAt) : IRow<ShopNumbers>;

    private sealed class NumbersModule : Module
    {
        public override void Add(Registry to) => to.Numbers<ShopNumbers>("shop/numbers");
    }

    private sealed class ShopModule : Module
    {
        public override void Add(Registry to)
        {
            to.Content<Good>("shop/goods");
            to.Content<Shop>("shop/shops");
            to.Stat(new Stat<Key<Good>, Amount>("Value", (_, _) => []) { Of = Aspect<Key<Good>>.By(good => good) });
            to.Stat(new Stat<TheGame, Amount>("Growth", (_, _) => []));
            to.Check<Shop>((reading, shop) => shop.Sells.Where(good => reading.Def(good).Tier > 6).Select(good => $"nobody can make {good}."));
        }
    }

    [Fact]
    public void RowsAreReadWithTheirNumbersAndFoundByTheirKey()
    {
        Rules rules = new(Files(), new ShopModule());
        Reading reading = rules.Read(rules.Start(1));
        Assert.Equal([new("bread"), new("salt-scrub")], reading.Defs<Good>().Select(good => good.Key));
        Assert.Equal(new Good(new("bread"), 1, new(150)), reading.Def(new Key<Good>("bread")));
        Assert.Equal(2, reading.Def(new Key<Shop>("bath/house")).Sells.Count);
        Assert.Equal("shop/goods/bread/name", reading.NameOf(new Key<Good>("bread")).Key);
        Assert.Empty(ContentCheck.Of(Files(), new ShopModule()));
    }

    [Fact]
    public void AScenariosRowTakesThePlaceOfTheBasesAndANewOneSaysWhoseWorthItHas()
    {
        ContentFiles files = Files() with { Scenario = Layer(("shop/goods.json", """[{"key": "bread", "tier": 3}, {"key": "rat-pie", "tier": 1, "worth": "salt-scrub"}]""")) };
        Rules rules = new(files, new ShopModule());
        Reading reading = rules.Read(rules.Start(1));
        Assert.Equal(new Good(new("bread"), 3, new(150)), reading.Def(new Key<Good>("bread")));
        Assert.Equal(new Good(new("rat-pie"), 1, new(900)), reading.Def(new Key<Good>("rat-pie")));
        Assert.Equal(3, reading.Defs<Good>().Count);
        Assert.Empty(ContentCheck.Of(files, new ShopModule()));
    }

    [Theory]
    // Form
    [InlineData("shop/goods.json", "\"tier\": 2", "\"tyre\": 2", 3, "salt-scrub", "tyre")]
    [InlineData("shop/goods.json", ", \"tier\": 2", "", 3, "salt-scrub", "tier")]
    [InlineData("shop/goods.json", "\"tier\": 2", "\"tier\": 2.5", 3, "salt-scrub", "$.tier")]
    [InlineData("shop/goods.json", "\"tier\": 2", "\"tier\": 2, \"tier\": 3", 3, "salt-scrub", "tier")]
    [InlineData("shop/goods.json", "\"tier\": 2", "\"tier\": 2, \"price\": 5", 3, "salt-scrub", "'price' is a number of balance")]
    [InlineData("shop/goods.json", "\"tier\": 2}", "\"tier\": 2", 4, "", "")]
    [InlineData("shop/shops.jsonl", "\"plus\": 100", "\"plus\": \"much\"", 1, "bakery", "$[1].plus")]
    [InlineData("balance.json", ",\n  \"shop/goods/salt-scrub\": {\"price\": 900}", "", 3, "salt-scrub", "balance.json has no 'price'")]
    [InlineData("balance.json", "\"price\": 900", "\"price\": 900, \"cost\": 1", 3, "shop/goods/salt-scrub", "No row wants 'cost'")]
    [InlineData("balance.json", "900}", "900},\n  \"shop/goods/bread\": {\"price\": 1}", 4, "shop/goods/bread", "stands twice")]
    // Keys
    [InlineData("shop/goods.json", "\"salt-scrub\"", "\"bread\"", 3, "bread", "stands twice")]
    [InlineData("shop/goods.json", "\"salt-scrub\"", "\"Salt Scrub\"", 3, "Salt Scrub", "A key is small letters")]
    [InlineData("shop/goods.json", "\"key\": \"salt-scrub\", ", "", 3, "", "needs a \"key\"")]
    // References
    [InlineData("shop/shops.jsonl", "\"salt-scrub\", \"bread\"]", "\"salt-scrub\", \"brot\"]", 2, "bath/house", "sells[1]: there is no shop/goods/brot")]
    [InlineData("shop/shops.jsonl", "{\"bread\": \"salt-scrub\"}", "{\"brot\": \"salt-scrub\"}", 2, "bath/house", "swaps[brot]: there is no shop/goods/brot")]
    [InlineData("shop/shops.jsonl", "\"of\": \"bread\"", "\"of\": \"brot\"", 1, "bakery", "gives[1]: there is no shop/goods/brot")]
    [InlineData("shop/shops.jsonl", "\"Growth\"", "\"Growth\", \"of\": \"bread\"", 1, "bakery", "gives[0]: 'Growth' is one number")]
    [InlineData("shop/shops.jsonl", "\"Growth\"", "\"Grwth\"", 1, "bakery", "gives[0]: there is no number called 'Grwth'")]
    // What a module asks
    [InlineData("shop/goods.json", "\"tier\": 2", "\"tier\": 7", 2, "bath/house", "nobody can make salt-scrub", "shop/shops.jsonl")]
    public void AFaultIsFoundWhereItStandsAndNothingElse(string file, string right, string wrong, int line, string row, string says, string? foundIn = null)
    {
        Fault fault = Assert.Single(ContentCheck.Of(Files((file, right, wrong)), new ShopModule()));
        Assert.Equal((says.StartsWith(ContentFiles.Balance, StringComparison.Ordinal) ? "shop/goods.json" : foundIn ?? file, line, row), (fault.File, fault.Line, fault.Row));
        Assert.Contains(says, fault.What);
    }

    [Theory]
    [InlineData("""[{"key": "shop", "opensAt": 9}]""", "")]
    [InlineData("[]", "The one row of numbers is missing.")]
    [InlineData("""[{"key": "shop", "opensAt": 9}, {"key": "stall", "opensAt": 5}]""", "The numbers of a system are one row.")]
    public void ASystemHasOneRowOfNumbers(string rows, string says)
    {
        ContentFiles files = ContentFiles.None with { Base = Layer(("shop/numbers.json", rows)) };
        Assert.Equal(says, string.Concat(ContentCheck.Of(files, new NumbersModule()).Select(fault => fault.What)));
        if (says.Length == 0) Assert.Equal(9, new Rules(files, new NumbersModule()) is var rules ? rules.Read(rules.Start(1)).The<ShopNumbers>().OpensAt : 0);
    }

    [Fact]
    public void NumbersOfASystemThatIsNotThereAreAFaultOnlyInTheWholeGame()
    {
        ContentFiles files = ContentFiles.None with { Base = Layer(("shop/numbers.json", """[{"key": "shop", "opensAt": 9}]"""), (ContentFiles.Balance, """{"bank/loans/small": {"price": 1}}""")) };
        Assert.Equal("There is no such kind of content.", Assert.Single(ContentCheck.Of(files, new NumbersModule())).What);
        Assert.NotNull(new Rules(files, new NumbersModule()));
    }

    [Fact]
    public void AMissingFileIsAFault()
    {
        ContentFiles none = ContentFiles.None;
        Assert.Equal(["shop/goods.json:0: This file is missing.", "shop/shops.json:0: This file is missing."], ContentCheck.Of(none, new ShopModule()).Select(fault => fault.ToString()));
        Assert.Throws<FaultyContent>(() => new Rules(none, new ShopModule()));
    }

    private static ContentFiles Files(params (string File, string Right, string Wrong)[] mistakes)
    {
        (string File, string Text)[] files = [("shop/goods.json", Goods), ("shop/shops.jsonl", Shops), (ContentFiles.Balance, Balance)];
        foreach ((string file, string right, string wrong) in mistakes)
        {
            int at = Array.FindIndex(files, one => one.File == file);
            Assert.Contains(right, files[at].Text);
            files[at].Text = files[at].Text.Replace(right, wrong);
        }
        return ContentFiles.None with { Base = Layer(files) };
    }

    private static Dictionary<string, ReadOnlyMemory<byte>> Layer(params (string File, string Text)[] files) =>
        files.ToDictionary(file => file.File, file => (ReadOnlyMemory<byte>)Encoding.UTF8.GetBytes(file.Text));
}
