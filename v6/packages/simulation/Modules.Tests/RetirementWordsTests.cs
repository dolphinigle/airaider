using System.Text;
using Misfits.Content;
using Misfits.Core;
using Misfits.Retirement;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Units;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>A letter as it is read, and the check of one archetype's words with a mistake in them.</summary>
public sealed class RetirementWordsTests : IDisposable
{
    private static readonly Texts Texts = Texts.Read(TestGame.Folder, "en");
    private static readonly Rules Few = new(WithOneVoice(TestGame.Content), GameModules.All());
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-letters-").FullName;
    private readonly TestGame _game = Company.New();
    private readonly RetirementWords _words = new(TestGame.Folder, "en", new(Texts));

    public RetirementWordsTests()
    {
        foreach (string file in new[] { "en/retirement/lives/bard", "en/retirement/letters/bard" })
        {
            Directory.CreateDirectory(Path.GetDirectoryName(PathOf(file))!);
            File.Copy(Path.Combine(TestGame.Folder, "big", file + ".json"), PathOf(file));
        }
    }

    public void Dispose() => Directory.Delete(_folder, recursive: true);

    [Fact]
    public void ALetterIsPutTogetherFromWhatIsWritten()
    {
        Id<Unit> ann = _game.JoinsPlain(Standing.Merc, "cooking", 17), bob = _game.Joins(Standing.Merc);
        _game.Becomes(ann, who => who with { Archetypes = [new("bard")], Gender = Gender.Woman });
        Assert.Null(_words.LetterOf(_game.Now, ann));
        Line place = Line.Of("fort/buildings/tavern/tier-1"); // any name will do
        _game.Do(change => change.WriteEpilogue(ann,
        [
            Memory("first-nightmare", MemoryRarity.Legendary, "place", place), Memory("love", MemoryRarity.Rare, "name", new Somebody(bob)),
            Memory("star", MemoryRarity.Epic, "skill", _game.Now.WordOf(new Key<Skill>("melee"), "doing")),
        ]));
        LetterText letter = _words.LetterOf(_game.Now, ann)!;
        string whole = string.Join("\n", [letter.Greeting, letter.Life, .. letter.Memories, letter.Farewell]);
        Assert.DoesNotContain('{', whole);
        Assert.DoesNotContain('[', whole);
        Assert.Equal(3, letter.Memories.Count);
        Assert.Contains("fighting up close", letter.Memories[1], StringComparison.OrdinalIgnoreCase);
        Epilogue epilogue = _game.Now.EpilogueOf(ann)!;
        Assert.Contains(new Teller(Texts).Tell(_game.Now, _game.Now.NameOf(_game.Now.Def(epilogue.Zone).Country)), letter.Life);
        Assert.Contains(new Teller(Texts).Says(_game.Now, new Somebody(ann)), new Teller(Texts).Says(_game.Now, epilogue.Title));

        static Remembered Memory(string kind, MemoryRarity rarity, string slot, Said said) => new(new(kind), rarity, [new(slot, said)], Line.Of($"test/{kind}"));
    }

    [Fact]
    public void WhatIsFilledInBeginsASentenceWithACapital()
    {
        HashSet<string> told = [];
        for (int number = 0; number < 12; number++)
        {
            Id<Unit> unit = _game.Joins(Standing.Merc);
            _game.Becomes(unit, who => who with { Archetypes = [new("bard")], Gender = Gender.Man });
            _game.Do(change => change.WriteEpilogue(unit, [new(new("first-hard"), MemoryRarity.Epic, [new("place", new Word("the old mill"))], Line.Of("test/memory"))]));
            told.Add(Assert.Single(_words.LetterOf(_game.Now, unit)!.Memories));
        }
        Assert.Equal(2, told.Count);
        Assert.Contains(told, text => text.Contains("The old mill", StringComparison.Ordinal));
        Assert.Contains(told, text => text.Contains("the old mill", StringComparison.Ordinal));
    }

    [Fact]
    public void WhatWasSaidStaysAsItWas()
    {
        Id<Unit> thrall = _game.Joins(Standing.Thrall);
        Remark remark = new(thrall, _game.Now.TongueOf(thrall), new("retire/comrade-retired"), Line: 7);
        SpokenLine line = _words.SaidIn(_game.Now, remark)!;
        _game.Do(change => change.ChangeStanding(thrall, Standing.Merc));
        Assert.Equal(line, _words.SaidIn(_game.Now, remark));
        Assert.Equal(new SpokenLine("Gone, then.", new("sad")), _words.SaidIn(_game.Now, remark with { Says = "Gone, then.", Sounds = new("sad") }));
    }

    [Fact]
    public void WhatIsWholeHasNoFault() => Assert.Empty(RetirementWordsCheck.Of(Few, _folder, "en"));

    [Theory]
    [InlineData("en/retirement/lives/bard", "\"man/cooking/low\"", "\"man/cookery/low\"", "man/cooking/low", "These words are missing.")]
    [InlineData("en/retirement/lives/bard", "{zone}", "{land}", "man/alchemy/high", "only {zone} can stand in such a text.")]
    [InlineData("en/retirement/letters/bard", "\"man/memory/love\": [", "\"man/memory/love\": [\"I fell in love.\", ", "man/memory/love", "it needs 2 texts.")]
    [InlineData("en/retirement/letters/bard", "{award}", "{prize}", "man/memory/award", "nothing can be put into such a text.")]
    public void AMistakeIsFound(string file, string right, string wrong, string key, string says)
    {
        string text = File.ReadAllText(PathOf(file));
        Assert.Contains(right, text);
        File.WriteAllText(PathOf(file), text.Replace(right, wrong));
        Assert.Contains(RetirementWordsCheck.Of(Few, _folder, "en"), fault => fault.File == $"big/{file}.json" && fault.Row == key && fault.What == says);
    }

    private string PathOf(string file) => Path.Combine(_folder, "big", file + ".json");

    private static ContentFiles WithOneVoice(ContentFiles all)
    {
        string bards = string.Join('\n', Encoding.UTF8.GetString(all.Base["retirement/voices.jsonl"].Span).Split('\n').Where(line => line.StartsWith("{\"key\": \"bard/", StringComparison.Ordinal)));
        return all with { Base = new Dictionary<string, ReadOnlyMemory<byte>>(all.Base) { ["retirement/voices.jsonl"] = Encoding.UTF8.GetBytes(bards) } };
    }
}
