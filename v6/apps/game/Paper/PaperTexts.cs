using Misfits.Content;
using Misfits.Core;
using Misfits.Events;
using Misfits.Game.Kit;
using Misfits.Game.Paper.Year;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>What a newspaper says, found on the disk. What is missing isn't printed.</summary>
internal sealed record PaperTexts(Dictionary<Id<NewsStory>, StoryWords> Front, IReadOnlyList<SmallNewsWords?> News, Dictionary<Remark, SpokenLine> Said, IReadOnlyDictionary<ToldStory, ToldWords> Told, IReadOnlyDictionary<Id<Unit>, LetterText> Letters)
{
    /// <summary>Asks the game now who plays in it. What comes back reads, on whichever thread.</summary>
    public static Func<PaperTexts> Of(Reading reading, NewspaperView paper, PaperTools tools, Phrasebook book)
    {
        (PaperWords words, PeopleWords people) = (tools.Words, tools.People);
        var front = paper.Front.Select(story => (story.Story.Id, Words: words.StoryFor(reading, story.Story))).ToArray();
        var news = paper.News.Select(small => words.NewsFor(reading, small.News)).ToArray();
        var said = SaidBy(reading, paper.Speakers(), people);
        var letters = paper.Retirement.Where(story => !story.IsBack).Select(story => (story.Life.Who.Unit, Letter: tools.Letters.LetterFor(reading, story.Life.Who.Unit))).ToArray();
        IEnumerable<BestOfSeason> told = paper.Edition is { } edition ? edition.Greatest is { } greatest ? edition.Seasons.Prepend(greatest) : edition.Seasons : [];
        var ofTheYear = ToldWords.Of(reading, told.Select(one => one.Story), words, book);
        return () => new(
            (from story in front let found = story.Words() where found is not null select (story.Id, found)).ToDictionary(),
            [.. news.Select(find => find())],
            said(),
            ofTheYear(),
            (from one in letters let found = one.Letter() where found is not null select (one.Unit, found)).ToDictionary());
    }

    /// <summary>The same way: what each of them says.</summary>
    public static Func<Dictionary<Remark, SpokenLine>> SaidBy(Reading reading, IEnumerable<RemarkView> speakers, PeopleWords people)
    {
        var asked = speakers.Select(says => says.Remark).Distinct().Select(remark => (Remark: remark, Words: people.SaidFor(reading, remark))).ToArray();
        return () => (from one in asked let found = one.Words() where found is not null select (one.Remark, found)).ToDictionary();
    }
}
