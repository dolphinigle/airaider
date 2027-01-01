using System.Text;
using Misfits.Content;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Quests;
using Misfits.Testing;
using Misfits.Trade;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>The words of one place and of one kind of enemy, taken from the game's own: read one by one, and checked with a mistake in them.</summary>
public sealed class QuestWordsTests : IDisposable
{
    private static readonly string[] Files = ["en/quests/places/the-robbers-woods", "about/quests/places/the-robbers-woods", "en/quests/notices/the-robbers-woods", "en/quests/openings/the-robbers-woods", "en/quests/askers", "en/fight/names/bandits"];
    private static readonly Key<Place> Woods = new("the-robbers-woods");
    private static readonly Rules Few = new(WithOnePlace(TestGame.Content), GameModules.All());
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-quests-").FullName;

    public QuestWordsTests()
    {
        foreach (string file in Files)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(PathOf(file))!);
            File.Copy(Path.Combine(TestGame.Folder, "big", file + ".json"), PathOf(file));
        }
    }

    public void Dispose() => Directory.Delete(_folder, recursive: true);

    [Fact]
    public void ARoomHasANameAndACurioItsWords()
    {
        QuestWords words = new(_folder, "en");
        Place place = Few.Read(Few.Start(0)).Def(Woods);
        Assert.All(place.Rooms, room => Assert.NotNull(words.RoomName(Woods, room.Key)));
        CurioWords chest = words.OfCurio(Woods, "c1-4-1")!;
        Assert.Equal(("Treasure chest", "picks the heavy lock with two bent wires"), (chest.Name, chest.Does[0]));
        Assert.Equal("The lid stands wide open, and the chest is empty.", chest.After);
        Assert.NotNull(words.OfCurio(Woods, "o3-4-1"));
        Assert.Null(words.OfCurio(Woods, "r1"));
        Assert.NotNull(words.About(Woods, "c1-4-1"));
    }

    [Fact]
    public void EachNoticeOfAFactionHasWhatItsEnvoySays()
    {
        QuestWords words = new(_folder, "en");
        Key<Country> bazaar = new("catfolk-bazaar");
        Assert.Equal(4, words.NoticesOf(Woods, null).Count);
        Assert.Equal(words.NoticesOf(Woods, bazaar).Count, words.OpeningsOf(Woods, bazaar).Count);
        Assert.Equal(new SpokenLine("When you give him his things back, try not to laugh. He feels stupid enough already.", new("laughing")), words.OpeningsOf(Woods, bazaar)[0]);
        Assert.Contains("the village reeve", words.AskersOf(null));
        Assert.NotEmpty(words.AskersOf(bazaar));
    }

    [Fact]
    public void SomebodyAsksForASideQuest()
    {
        QuestWords words = new(_folder, "en");
        Reading reading = Few.Read(Few.Start(0));
        SideQuest ours = new(new(1), Board.GoodsAndLoans, new AsksGoods(new("wood"), Amount.Of(5)), 1, 5, Telling: 901), theirs = ours with { Deal = new(new("catfolk-bazaar")) };
        Assert.Equal(words.AskersOf(null)[901 % words.AskersOf(null).Count], words.AskerOf(reading, ours));
        Assert.Contains(words.AskerOf(reading, theirs), words.AskersOf(new("catfolk-bazaar")));
    }

    [Fact]
    public void FoesAndBossesHaveNames()
    {
        EnemyWords words = new(_folder, "en");
        Key<EnemyKind> bandits = new("bandits");
        Assert.Contains("Ditch Ambusher", words.NamesOfFoes(bandits));
        Assert.Contains("Butcher of Three Fords", words.NamesOfBosses(bandits, new("butcher")));
        Assert.Contains("Gallows", words.BeforeBossWords(bandits));
    }

    [Fact]
    public void WhatIsWholeHasNoFault()
    {
        Assert.Empty(QuestWordsCheck.Of(Few, _folder, "en"));
        Assert.DoesNotContain(EnemyWordsCheck.Of(Few, _folder, "en"), fault => fault.File == "big/en/fight/names/bandits.json");
    }

    [Theory]
    [InlineData("en/quests/places/the-robbers-woods", "\"r1\"", "\"r13\"", "r1", "These words are missing.")]
    [InlineData("en/quests/places/the-robbers-woods", "\"picks the heavy lock with two bent wires\", ", "", "c1-4-1", "it must say what is done with each of its 2 skills.")]
    [InlineData("en/quests/places/the-robbers-woods", ", \"after\": \"The lid stands wide open, and the chest is empty.\"", "", "c1-4-1", "it must say what is seen when it is over.")]
    [InlineData("about/quests/places/the-robbers-woods", "\"c1-4-1\"", "\"c1-4-9\"", "c1-4-9", "Nothing asks for these words.")]
    [InlineData("en/quests/notices/the-robbers-woods", "\"people\"", "\"nobody\"", "people", "These words are missing.")]
    [InlineData("en/quests/openings/the-robbers-woods", "stupid enough already.\", \"laughing\"", "stupid enough already.\", \"hurt\"", "catfolk-bazaar", "no line can be said 'hurt'.")]
    [InlineData("en/quests/openings/the-robbers-woods", "try not to laugh", "try not to {A}", "catfolk-bazaar", "nothing can be put into such a text.")]
    [InlineData("en/quests/askers", "\"the village reeve\"", "\"\"", "people", "a text is empty.")]
    [InlineData("en/fight/names/bandits", "\"bosses/butcher\"", "\"bosses/baker\"", "bosses/baker", "Nothing asks for these words.")]
    public void AMistakeIsFound(string file, string right, string wrong, string key, string says)
    {
        string text = File.ReadAllText(PathOf(file));
        Assert.Contains(right, text);
        File.WriteAllText(PathOf(file), text.Replace(right, wrong));
        Seq<Fault> faults = file.Contains("/fight/", StringComparison.Ordinal) ? EnemyWordsCheck.Of(Few, _folder, "en") : QuestWordsCheck.Of(Few, _folder, "en");
        Assert.Contains(faults, fault => fault.File == $"big/{file}.json" && fault.Row == key && fault.What == says);
    }

    private string PathOf(string file) => Path.Combine(_folder, "big", file + ".json");

    private static ContentFiles WithOnePlace(ContentFiles all)
    {
        string place = Encoding.UTF8.GetString(all.Base["quests/places.jsonl"].Span).Split('\n').Single(line => line.StartsWith($"{{\"key\": \"{Woods}\"", StringComparison.Ordinal));
        return all with { Base = new Dictionary<string, ReadOnlyMemory<byte>>(all.Base) { ["quests/places.jsonl"] = Encoding.UTF8.GetBytes(place) } };
    }
}
