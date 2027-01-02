using System.Text.RegularExpressions;
using Misfits.Core;
using Misfits.Events;
using Misfits.Fort;
using Misfits.Records;
using Misfits.Relations;
using Misfits.Units;

namespace Misfits.Content;

/// <summary>Small news as they are printed.</summary>
/// <param name="Head">In capitals, before the title and alone in the list: "OUR FIRST BOMBS".</param>
public sealed record SmallNewsWords(string Head, string Title, string Text);

/// <summary>
/// The stories of a newspaper with everybody's names in them. Each is asked for in two steps: who plays in it, of the game and now; and its words, which lie
/// on the disk, whenever one likes and on any thread.
/// </summary>
public sealed partial class PaperWords(string contentFolder, string language, Teller teller)
{
    private const string Building = "building/";

    private readonly EventWords _words = new(contentFolder, language);

    public Func<StoryWords?> StoryFor(Reading reading, NewsStory story)
    {
        if (story.InWords is { } own) return () => new(own.Title, own.Text);
        Func<string, string> filled = Filled(reading, story.With, [("A", story.A), ("B", story.B)], story.C);
        return () => _words.StoryOf(story.Event, story.Story) is { } words ? new(filled(words.Title), filled(words.Text)) : null;
    }

    public Func<SmallNewsWords?> NewsFor(Reading reading, SmallNews news)
    {
        Func<string, string> filled = Filled(reading, news.With, [("A", news.A), ("B", news.B)], child: null);
        return () => _words.HeadOf(news.News) is { } head && _words.StoryOf(news.News, news.Story) is { } words ? new(filled(head).ToUpperInvariant(), filled(words.Title), filled(words.Text)) : null;
    }

    private Func<string, string> Filled(Reading reading, Seq<Slot> with, (string Role, Id<Unit>? Who)[] cast, Id<Person>? child)
    {
        Dictionary<string, string> says = with.ToDictionary(slot => slot.Name, slot => teller.Says(reading, slot.Said));
        foreach ((string role, Id<Unit>? who) in cast) if (who is { } unit) says[role] = reading.Unit(unit).Name.Given;
        if (child is { } person) says["C"] = reading.GivenNameOf(person);
        // At the beginning of a sentence.
        foreach ((string name, string said) in says.ToArray()) says.TryAdd(Capital(name), Capital(said));
        return text => Hole().Replace(text, hole => hole.Groups[1].Value is var name && name.StartsWith(Building, StringComparison.Ordinal)
            ? teller.Tell(reading.NameOf(new Key<BuildingKind>(name[Building.Length..]))) : says.GetValueOrDefault(name, hole.Value));
    }

    private static string Capital(string word) => word.Length == 0 ? word : char.ToUpperInvariant(word[0]) + word[1..];

    [GeneratedRegex(@"\{([^{}]+)\}")]
    private static partial Regex Hole();
}
