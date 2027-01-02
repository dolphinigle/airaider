using Misfits.Content;
using Misfits.Core;
using Misfits.Events;
using Misfits.Records;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Calendar;
using Misfits.Week;
using Xunit;

namespace Misfits.Modules.Tests;

public sealed class PaperWordsTests
{
    private const int Weeks = 16;

    private static readonly Teller Says = Teller.Of(TestGame.Folder, "en");
    private static readonly PaperWords Words = new(TestGame.Folder, "en", Says);

    /// <summary>Half a year of a full fort: weddings, births, nicknames, wars of others.</summary>
    [Fact]
    public void NoNameIsLeftOut()
    {
        TestGame game = FullFort.New();
        int stories = 0;
        for (int i = 0; i < Weeks; i++)
        {
            game.Must(new EndWeek());
            int week = game.Now.Week();
            foreach (NewsStory story in game.Now.StoriesOf(week))
            {
                StoryWords says = Words.StoryFor(game.Now, story)()!;
                IsWhole(says.Title + says.Text);
                foreach (Deed did in story.Did) IsWhole(Says.Tell(game.Now, did.Says));
                stories++;
            }
            foreach (SmallNews news in game.Now.PaperOf(week)!.News)
            {
                SmallNewsWords says = Words.NewsFor(game.Now, news)()!;
                IsWhole(says.Head + says.Title + says.Text);
                Assert.Equal(says.Head.ToUpperInvariant(), says.Head);
                stories++;
            }
        }
        Assert.InRange(stories, Weeks, 12 * Weeks);
    }

    [Fact]
    public void WordsOfItsOwnGoBeforeTheWrittenOnes()
    {
        TestGame game = FullFort.New();
        while (game.Now.StoriesOf(game.Now.Week()).Count == 0) game.Must(new EndWeek());
        NewsStory story = game.Now.StoriesOf(game.Now.Week())[0] with { InWords = new("A Fine Day", "Everybody came.") };
        Assert.Equal(new StoryWords("A Fine Day", "Everybody came."), Words.StoryFor(game.Now, story)());
    }

    /// <summary>Every hole is filled, and what fills it has words: a missing one shows its key in brackets.</summary>
    private static void IsWhole(string text)
    {
        Assert.DoesNotContain("{", text);
        Assert.DoesNotContain("[", text);
    }
}
