using System.Diagnostics;
using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>What is told of a week in the chronicle, in words.</summary>
/// <param name="Head">What happened.</param>
/// <param name="Under">A lighter line below it.</param>
internal sealed record ToldWords(string Head, string? Under, string? Text)
{
    /// <summary>The years of a company that have a name of their own: "Our First Year".</summary>
    private static readonly string[] Named =
    [
        "paper/our-year/1", "paper/our-year/2", "paper/our-year/3", "paper/our-year/4", "paper/our-year/5",
        "paper/our-year/6", "paper/our-year/7", "paper/our-year/8", "paper/our-year/9", "paper/our-year/10",
    ];

    /// <param name="year">From 1.</param>
    public static Line TitleOf(int year) => year <= Named.Length ? Line.Of(Named[year - 1]) : Line.Of("paper/our-year/later", ("year", Amount.Of(year)));

    /// <summary>Asks the game now who plays in them. What comes back reads, on whichever thread; what has no words is left out.</summary>
    public static Func<Dictionary<ToldStory, ToldWords>> Of(Reading reading, IEnumerable<ToldStory> all, PaperWords words, Phrasebook book)
    {
        var asked = all.Distinct().Select(told => (Told: told, Find: Finder(reading, told, words, book))).ToArray();
        return () => (from one in asked let found = one.Find() where found is not null select (one.Told, found)).ToDictionary();
    }

    private static Func<ToldWords?> Finder(Reading reading, ToldStory told, PaperWords words, Phrasebook book)
    {
        switch (told)
        {
            case ToldStory.OfEvent { Story.Story: var story }:
                Func<StoryWords?> ofStory = words.StoryFor(reading, story);
                return () => ofStory() is { } says ? new(says.Title, null, says.Text) : null;
            case ToldStory.OfNews { News.News: var news }:
                Func<SmallNewsWords?> ofNews = words.NewsFor(reading, news);
                return () => ofNews() is { } says ? new(says.Head, says.Title, says.Text) : null;
            case ToldStory.OfRetirement { Story: var story }:
                ToldWords said = new(book.Said(story.Title), null, book.Say(story.Below));
                return () => said;
            case ToldStory.OfQuest quest:
                ToldWords known = new(book.Say(quest.Name), book.Say(Line.Of("paper/against", ("enemy", quest.Against))), null);
                return () => known;
            default: throw new UnreachableException($"Nobody says what {told} is.");
        }
    }
}
