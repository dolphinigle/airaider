using System.Text;
using Misfits.Content;
using Misfits.Core;
using Misfits.Events;
using Misfits.Records;
using Misfits.Testing;
using Xunit;

namespace Misfits.Modules.Tests;

/// <summary>The stories of a few events and of one piece of small news: read one by one, and checked with a mistake in them.</summary>
public sealed class EventWordsTests : IDisposable
{
    private static readonly string[] Files = ["events/e00", "events/e72", "records/news/n00"];
    private static readonly Rules Few = new(WithTheseFiles(TestGame.Content), GameModules.All());
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-events-").FullName;

    public EventWordsTests()
    {
        foreach (string file in Files)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(PathOf(file))!);
            File.Copy(Path.Combine(TestGame.Folder, "big/en", file + ".json"), PathOf(file));
        }
    }

    public void Dispose() => Directory.Delete(_folder, recursive: true);

    [Fact]
    public void EachStoryHasItsNumber()
    {
        EventWords words = new(_folder, "en");
        Key<Event> dreadFog = new("e0092");
        Assert.NotEqual(words.StoryOf(dreadFog, 1), words.StoryOf(dreadFog, 4));
        Assert.Null(words.StoryOf(dreadFog, 0));
        Assert.Null(words.StoryOf(dreadFog, 5));
        Key<News> joins = new("n0004");
        Assert.Equal("CAPTIVE {A} JOINS", words.HeadOf(joins));
        Assert.Equal("Advice from the Cell Window", words.StoryOf(joins, 1)!.Title);
        Assert.Null(words.HeadOf(new("n0999")));
    }

    [Fact]
    public void WhatIsWholeHasNoFault() => Assert.Empty(EventWordsCheck.Of(Few, _folder, "en"));

    [Theory]
    [InlineData("records/news/n00", "\"n0004\"", "\"n0003\"", "n0004", "These words are missing.")]
    [InlineData("records/news/n00", "{A} watched our drills", "{B} watched our drills", "n0004", "nobody fills {B}.")]
    [InlineData("records/news/n00", "CAPTIVE {A} JOINS", "CAPTIVE {C} JOINS", "n0004", "nobody fills {C}.")]
    [InlineData("records/news/n00", "\"Advice from the Cell Window\", ", "", "n0004", "a story has a title and a text.")]
    [InlineData("records/news/n00", "{A} watched our drills", "The {building/smithies} watched {A}", "n0004", "nobody fills {building/smithies}.")]
    [InlineData("records/news/n00", "{A} watched our drills", "{A watched our drills", "n0004", "nothing can be put into such a text.")]
    public void AMistakeIsFound(string file, string right, string wrong, string row, string says)
    {
        string text = File.ReadAllText(PathOf(file));
        Assert.Contains(right, text);
        File.WriteAllText(PathOf(file), text.Replace(right, wrong));
        Assert.Contains(EventWordsCheck.Of(Few, _folder, "en"), fault => fault.File == $"big/en/{file}.json" && fault.Row == row && fault.What == says);
    }

    private string PathOf(string file) => Path.Combine(_folder, "big/en", file + ".json");

    /// <summary>Only the rows whose words lie in the files.</summary>
    private static ContentFiles WithTheseFiles(ContentFiles all)
    {
        Dictionary<string, ReadOnlyMemory<byte>> files = new(all.Base);
        foreach ((string rows, string folder) in new[] { ("events/events.jsonl", "events/"), ("records/news.jsonl", "records/news/") })
        {
            string[] starts = [.. Files.Where(file => file.StartsWith(folder, StringComparison.Ordinal)).Select(file => $"{{\"key\": \"{file[folder.Length..]}")];
            files[rows] = Encoding.UTF8.GetBytes(string.Join('\n', Encoding.UTF8.GetString(files[rows].Span).Split('\n').Where(line => starts.Any(start => line.StartsWith(start, StringComparison.Ordinal)))));
        }
        return all with { Base = files };
    }
}
