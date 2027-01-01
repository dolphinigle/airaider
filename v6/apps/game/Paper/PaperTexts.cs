using Misfits.Content;
using Misfits.Core;
using Misfits.Events;
using Misfits.Game.Kit;
using Misfits.Game.Paper.Year;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>What a newspaper says, found on the disk. What is missing isn't printed.</summary>
internal sealed record PaperTexts(Dictionary<Id<NewsStory>, StoryWords> Front, IReadOnlyList<SmallNewsWords?> News, Dictionary<Remark, SpokenLine> Said, IReadOnlyDictionary<ToldStory, ToldWords> Told)
{
    /// <summary>Asks the game now who plays in it. What comes back reads, on whichever thread.</summary>
    public static Func<PaperTexts> Of(Reading reading, NewspaperView paper, PaperWords words, PeopleWords people, Phrasebook book)
    {
        var front = paper.Front.Select(story => (story.Story.Id, Words: words.StoryFor(reading, story.Story))).ToArray();
        var news = paper.News.Select(small => words.NewsFor(reading, small.News)).ToArray();
        var said = paper.Front.Select(story => story.Says).Concat(paper.News.Select(small => small.Says)).OfType<RemarkView>().Select(says => (says.Remark, Words: people.SaidFor(reading, says.Remark))).ToArray();
        IEnumerable<BestOfSeason> told = paper.Edition is { } edition ? edition.Greatest is { } greatest ? edition.Seasons.Prepend(greatest) : edition.Seasons : [];
        var ofTheYear = ToldWords.Of(reading, told.Select(one => one.Story), words, book);
        return () => new(
            (from story in front let found = story.Words() where found is not null select (story.Id, found)).ToDictionary(),
            [.. news.Select(find => find())],
            (from remark in said let found = remark.Words() where found is not null select (remark.Remark, found)).DistinctBy(one => one.Remark).ToDictionary(),
            ofTheYear());
    }
}
