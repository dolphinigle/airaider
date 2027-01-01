using System.Text;
using Misfits.Core;
using Xunit;

namespace Misfits.Content.Tests;

/// <summary>A content folder of its own for each test, on the real disk.</summary>
public sealed class TextsTests : IDisposable
{
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-content-").FullName;

    [Words("name", MayHave = ["woman"])]
    private sealed record Good(Key<Good> Key) : IRow<Good>;

    /// <summary>One word for each of its rooms.</summary>
    private sealed record House(Key<House> Key, int Rooms) : IRow<House>, IWorded
    {
        public IEnumerable<string> Words => Enumerable.Range(1, Rooms).Select(room => $"room-{room}");
    }

    private sealed record Somebody(string Id) : Said;

    private sealed class Shop : Module
    {
        public override void Add(Registry to)
        {
            to.Content<Good>("shop/goods");
            to.Content<House>("shop/houses");
            to.Named<Good>("good", (reading, key) => reading.WordOf(key, "name"));
            to.Said<Somebody>((_, who) => new Word($"the one called {who.Id}"));
        }
    }

    public TextsTests()
    {
        Write("shop/goods.json", """
            [{"key": "bread"},
             {"key": "salt-scrub"}]
            """);
        Write("shop/houses.json", """[{"key": "inn", "rooms": 2}]""");
        Write("text/en/shop/houses.json", """{"inn": {"room-1": "The small one", "room-2": "The big one"}}""");
        Write("text/en/shop/goods.json", """
            {
              "bread": {"name": "Bread"},
              "salt-scrub": {"name": "Salt scrub", "woman": "Salt scrub for women"}
            }
            """);
        Write("text/en/shop.json", """
            {
              "sold": "{who} bought {amount} {what} for {gold} gold, {share} off. Like {good:salt-scrub}!",
              "shut": "Shut"
            }
            """);
        Write("scenarios/short/shop/goods.json", """[{"key": "rat-pie"}]""");
    }

    public void Dispose() => Directory.Delete(_folder, recursive: true);

    [Fact]
    public void ALineIsToldWithEverythingInIt()
    {
        Rules rules = new(ContentFolder.Read(_folder), new Shop());
        Reading reading = rules.Read(rules.Start(1));
        Teller teller = new(Texts.Read(_folder, "en"));
        Line sold = Line.Of("shop/sold", ("who", new Somebody("Änn")), ("amount", new Amount(123_450)), ("what", reading.NameOf(new Key<Good>("bread"))), ("gold", Amount.Of(1_000_000)), ("share", new Share(12_500)));
        Assert.Equal("the one called Änn bought 1,234.5 Bread for 1,000,000 gold, 12.5% off. Like Salt scrub!", teller.Tell(reading, sold));
        Assert.Equal("[shop/lost]", teller.Tell(reading, Line.Of("shop/lost")));
        Assert.Contains("{who} bought", teller.Tell(reading, Line.Of("shop/sold")));
    }

    [Fact]
    public void WordsCanBeAskedForBeforeAGameIsOpen()
    {
        Teller teller = new(Texts.Read(_folder, "en"));
        Assert.Equal("Shut", teller.Tell(Line.Of("shop/shut")));
        Assert.Throws<InvalidOperationException>(() => teller.Tell(Line.Of("shop/sold", ("who", new Somebody("Ann")))));
        Assert.Throws<InvalidOperationException>(() => teller.Tell(Line.Of("shop/sold"))); // {good:salt-scrub} asks the game what it is called.
    }

    [Fact]
    public void AScenarioLiesInItsOwnFolder()
    {
        Assert.Equal(2, Goods(null));
        Assert.Equal(3, Goods("short"));

        int Goods(string? scenario)
        {
            Rules rules = new(ContentFolder.Read(_folder, scenario), new Shop());
            return rules.Read(rules.Start(1)).Defs<Good>().Count;
        }
    }

    [Fact]
    public void WholeContentHasNoFault() => Assert.Empty(Faults());

    [Theory]
    [InlineData("shop/goods.json", "\"name\": \"Bread\"", "\"nam\": \"Bread\"", "shop/goods.json:1: 'bread': It has no 'name'|text/en/shop/goods.json:2: 'shop/goods/bread/nam': Nothing asks for")]
    [InlineData("shop/goods.json", "\"Bread\"", "\"\"", "text/en/shop/goods.json:2: 'shop/goods/bread/name': This text is empty")]
    [InlineData("shop/houses.json", "room-2", "room-3", "shop/houses.json:1: 'inn': It has no 'room-2'|text/en/shop/houses.json:1: 'shop/houses/inn/room-3': Nothing asks for")]
    [InlineData("shop.json", "\"shut\"", "\"open\"", "Shop.cs:2: The text shop/shut is missing|text/en/shop.json:3: 'shop/open': Nothing asks for")]
    [InlineData("shop.json", "Shut", "It’s shut", "text/en/shop.json:3: 'shop/shut': Apostrophes")]
    [InlineData("shop.json", "{good:salt-scrub}", "{good:sugar}", "text/en/shop.json:2: 'shop/sold': There is no good called 'sugar'")]
    [InlineData("shop.json", "{gold}", "{gold", "text/en/shop.json:2: 'shop/sold': A hole in a text")]
    [InlineData("shop.json", "\"Shut\"", "3", "text/en/shop.json:1: A text is written in quotes")]
    public void AFaultInTheWordsIsFoundWhereItStands(string file, string right, string wrong, string says)
    {
        string path = Path.Combine(_folder, "text/en", file);
        string text = File.ReadAllText(path);
        Assert.Contains(right, text);
        File.WriteAllText(path, text.Replace(right, wrong));
        Assert.Collection(Faults(), [.. says.Split('|').Select(part => (Action<Fault>)(fault => Assert.StartsWith(part, fault.ToString())))]);
    }

    [Fact]
    public void AKeyThatWasReleasedMayNotGo()
    {
        Rules rules = new(ContentFolder.Read(_folder), new Shop());
        Assert.Equal(["shop/goods/butter"], ContentCheck.LostKeys(rules, ["shop/goods/bread", "shop/goods/butter", ""]).Select(fault => fault.Row));
    }

    private Seq<Fault> Faults()
    {
        try
        {
            return TextCheck.Of(new(ContentFolder.Read(_folder), new Shop()), Texts.Read(_folder, "en"), [("Shop.cs", "Say(Line.Of(\"shop/sold\", x));\nBecause(\"shop/shut\")")]);
        }
        catch (FaultyContent faulty) { return faulty.Faults; }
    }

    private void Write(string path, string text)
    {
        string file = Path.Combine(_folder, path);
        Directory.CreateDirectory(Path.GetDirectoryName(file)!);
        File.WriteAllText(file, text, new UTF8Encoding(false));
    }
}
