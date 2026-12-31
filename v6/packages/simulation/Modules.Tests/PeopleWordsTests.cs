using System.Text;
using Misfits.Content;
using Misfits.Core;
using Misfits.Units;
using Misfits.Testing;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>The words of a few people, taken from the game's own: read one by one, and checked with a mistake in them.</summary>
public sealed class PeopleWordsTests : IDisposable
{
    private static readonly string[] Files =
        ["en/units/lines/bard", "en/units/lines/thrall-shy", "en/units/captive-words/shy", "en/units/stories/cook", "en/units/pair-names/bard", "about/units/looks/catkin-man"];

    private static readonly Rules Few = new(WithFew(ContentFolder.Read(TestGame.Folder)), GameModules.All());
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-people-").FullName;
    private readonly Reading _reading = Few.Read(Few.Start(0));

    public PeopleWordsTests()
    {
        foreach (string file in Files)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(PathOf(file))!);
            File.Copy(Path.Combine(TestGame.Folder, "big", file + ".json"), PathOf(file));
        }
    }

    public void Dispose() => Directory.Delete(_folder, recursive: true);

    [Fact]
    public void SomebodySpeaksByMomentAndByWhatTheyDo()
    {
        PeopleWords words = new(_folder, "en");
        Seq<SpokenLine> hired = words.LinesOf(new Key<Archetype>("bard"), Gender.Man, Moment("orders/hired"));
        Assert.Contains(hired, line => line.Says == "Really? I had a whole sad ballad ready for a no!" && line.Expression == new Key<Noise>("surprised"));

        SpokenLine greeting = Assert.Single(words.LinesOf(new Key<Archetype>("bard"), Gender.Man, Moment("skill/greeting"), "nature"));
        Assert.StartsWith("Is your soil clay?", greeting.Says, StringComparison.Ordinal);
        Assert.All(words.LinesOf(new Key<Archetype>("bard"), Gender.Woman, Moment("skill/put-to-work"), "melee"), line => Assert.Null(line.Expression));
        Assert.NotEmpty(words.LinesOf(new Key<Disposition>("shy"), Gender.Woman, Moment("week/healed")));
        Assert.Empty(words.LinesOf(new Key<Archetype>("nobody"), Gender.Woman, Moment("week/healed")));
    }

    [Fact]
    public void EveryoneHasALifeANameAndALook()
    {
        PeopleWords words = new(_folder, "en");
        Seq<LifeStory> captive = words.StoriesOf(new("cook"), new("bard"), Gender.Woman, isCaptive: true);
        Assert.Equal(2, captive.Count);
        Assert.NotEqual(captive, words.StoriesOf(new("cook"), new("bard"), Gender.Woman, isCaptive: false));
        Assert.NotNull(words.NameOf(new("bard"), new("gentle-giant"), Gender.Man));
        Assert.NotNull(words.CaptiveSays(new("shy"), Gender.Man, "melee/polearm"));
        AboutLook brewer = words.About(_reading.Def(new Key<Look>("catkin-man/alchemy-1")))!;
        Assert.Equal("Catkin syrup brewer", brewer.Name);
        Assert.Contains("hugs the copper kettle", brewer.Poses!["idle"], StringComparison.Ordinal);
    }

    [Fact]
    public void WhatIsWholeHasNoFault() => Assert.DoesNotContain(PeopleWordsCheck.Of(Few, _folder, "en"), fault => fault.File is "big/en/units/lines/bard.json" or "big/en/units/captive-words/shy.json" or "big/about/units/looks/catkin-man.json");

    [Theory]
    [InlineData("en/units/lines/bard", "\"week/healed\"", "\"week/heeled\"", "week/healed", "These words are missing.")]
    [InlineData("en/units/lines/bard", "\"week/healed\"", "\"week/heeled\"", "week/heeled", "Nothing asks for these words.")]
    [InlineData("en/units/lines/bard", "ready for a no!\", \"surprised\"", "ready for a no!\", \"hurt\"", "orders/hired", "no line can be said 'hurt'.")]
    [InlineData("en/units/lines/bard", "ready for a no!\", \"surprised\"", "ready for a no!\"", "orders/hired", "a line has its expression beside it.")]
    [InlineData("en/units/lines/bard", "ready for a no!", "ready for {a} no!", "orders/hired", "only {B}, the other person")]
    [InlineData("en/units/captive-words/shy", "\"cooking\": {\"man\"", "\"cooking\": {\"boy\"", "cooking", "it must be there for man and woman")]
    [InlineData("en/units/stories/cook", "\"bard/captive/man\": [[", "\"bard/captive/man\": [[\"\", ", "bard/captive/man", "it needs 2 stories")]
    [InlineData("about/units/looks/catkin-man", "\"name\": \"Catkin syrup brewer\"", "\"name\": \"\"", "alchemy-1", "it needs a name")]
    public void AMistakeIsFound(string file, string right, string wrong, string key, string says)
    {
        string text = File.ReadAllText(PathOf(file));
        Assert.Contains(right, text);
        File.WriteAllText(PathOf(file), text.Replace(right, wrong));
        Assert.Contains(PeopleWordsCheck.Of(Few, _folder, "en"), fault => fault.File == $"big/{file}.json" && fault.Row == key && fault.What.StartsWith(says, StringComparison.Ordinal));
    }

    [Fact]
    public void AFileOfNobodyIsFound()
    {
        File.Copy(PathOf("en/units/lines/bard"), PathOf("en/units/lines/barde"));
        Assert.Contains(PeopleWordsCheck.Of(Few, _folder, "en"), fault => fault is { File: "big/en/units/lines/barde.json", What: "Nobody has these words." });
    }

    private Moment Moment(string key) => _reading.Def(new Key<Moment>(key));

    private string PathOf(string file) => Path.Combine(_folder, "big", file + ".json");

    /// <summary>One archetype, one disposition, one background and the looks of one people: their words are quickly read.</summary>
    private static ContentFiles WithFew(ContentFiles all)
    {
        Dictionary<string, ReadOnlyMemory<byte>> files = new(all.Base);
        Keep("units/archetypes.json", "bard", "gentle-giant");
        Keep("units/dispositions.json", "shy");
        Keep("units/backgrounds.json", "cook");
        Keep("units/looks.jsonl", "catkin-man/");
        files["units/look-grades.jsonl"] = default;
        return all with { Base = files };

        void Keep(string file, params string[] starts)
        {
            string[] rows = [.. Encoding.UTF8.GetString(files[file].Span).Split('\n').Where(line => starts.Any(start => line.TrimStart().StartsWith($"{{\"key\": \"{start}", StringComparison.Ordinal)))];
            files[file] = Encoding.UTF8.GetBytes(file.EndsWith('l') ? string.Join('\n', rows) : $"[{string.Join('\n', rows).TrimEnd(',')}]");
        }
    }
}
