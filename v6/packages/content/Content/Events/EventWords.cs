using Misfits.Core;
using Misfits.Events;
using Misfits.Records;

namespace Misfits.Content;

/// <summary>What the newspaper says of one story. Who plays in it is still to be put in: {A}, {B}.</summary>
public sealed record StoryWords(string Title, string Text);

/// <summary>The stories of the week's events and of the small news, 7 MB in all: one is taken from the disk when it is printed, or read again in an old paper.</summary>
public sealed class EventWords(string contentFolder, string language)
{
    internal const string Events = "events", News = "records/news";

    // The first signs of a key that share a file: a hundred rows or so.
    private const int SharedStart = 3;

    private readonly BigWords _words = new(contentFolder, language);

    /// <param name="number">The story's place in its row, the first is 1.</param>
    public StoryWords? StoryOf(Key<Event> row, int number) => Told(_words.Find<string[][]>(FileOf(row), row.Name), number);

    public StoryWords? StoryOf(Key<News> row, int number) => Told(_words.Find<Written>(FileOf(row), row.Name)?.Stories, number);

    /// <summary>The titles of all stories, by their event; each file is read once.</summary>
    public IReadOnlyDictionary<string, string[]> Titles() => _words.FilesOf(Events).SelectMany(file => _words.All<string[][]>(file)).ToDictionary(row => row.Key, row => row.Value.Select(story => story[0]).ToArray());

    /// <summary>What stands before the title of small news, and alone in the list: "OUR FIRST BOMBS".</summary>
    public string? HeadOf(Key<News> row) => _words.Find<Written>(FileOf(row), row.Name)?.Head;

    internal static string FileOf(Key<Event> row) => $"{Events}/{row.Name[..SharedStart]}";
    internal static string FileOf(Key<News> row) => $"{News}/{row.Name[..SharedStart]}";

    private static StoryWords? Told(string[][]? stories, int number) => number >= 1 && number <= stories?.Length ? new(stories[number - 1][0], stories[number - 1][1]) : null;

    internal sealed record Written(string Head, string[][] Stories);
}
