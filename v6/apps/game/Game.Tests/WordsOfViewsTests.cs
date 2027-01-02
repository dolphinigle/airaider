using System.Collections;
using System.Reflection;
using Misfits.Content;
using Misfits.Core;
using Misfits.Quests;
using Misfits.TestCompany;
using Misfits.Testing;
using Misfits.Views;
using Misfits.Week;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>A text that nobody has written shows its key to the player. Every line of these pages is told here once, as the player would read it.</summary>
public sealed class WordsOfViewsTests
{
    private static readonly Teller Teller = new(Texts.Read(TestGame.Folder, "en"));

    [Fact]
    public void EverythingOnTheQuestBoardHasItsWords()
    {
        TestGame game = FullFort.LeavingFor(new("the-crypt"), new("melee"), new("ranged"), new("spirit"));
        // One of every faction, since each has its own name and cloth.
        foreach (Factions.Faction faction in game.Now.Defs<Factions.Faction>()) game.Do(change => change.AddCard(new(Origin.Outside, 1) { Wish = new() { Client = new(faction.Country, Units.Gender.Man) } }));
        QuestBoardView board = game.Now.QuestBoardView();
        Assert.Equal(game.Now.Defs<Factions.Faction>().Select(faction => faction.Key).Order(), board.Notices.Select(notice => notice.Client?.Faction).OfType<Key<Factions.Faction>>().Distinct().Order());
        Assert.Equal([], Unwritten(game.Now, board));
    }

    [Fact]
    public void EverythingThatIsWatchedHasItsWords()
    {
        TestGame game = FullFort.LeavingFor(new("the-crypt"), new("melee"), new("ranged"), new("spirit"));
        Reading before = game.Copy().Now;
        Assert.Equal([], Unwritten(before, before.QuestShow(game.Now, game.Must(new EndWeek()))!));
    }

    [Fact]
    public void EverythingInTheJournalHasItsWords()
    {
        Reading reading = FullFort.New().Now;
        Assert.Equal([], JournalChapters.All.SelectMany(chapter => Unwritten(reading, reading.Journal(chapter))));
    }

    private static IEnumerable<string> Unwritten(Reading reading, object view) => LinesIn(view, []).Distinct().Select(line => Teller.Tell(reading, line)).Where(says => says.Contains('[', StringComparison.Ordinal)).Distinct();

    private static IEnumerable<Line> LinesIn(object? of, HashSet<object> seen)
    {
        if (of is null or string || of.GetType().IsPrimitive || of.GetType().IsEnum || !of.GetType().IsValueType && !seen.Add(of)) yield break;
        if (of is Line line)
        {
            yield return line;
            yield break;
        }
        IEnumerable<object?> parts = of is IEnumerable all ? all.Cast<object?>()
            : of.GetType().Namespace?.StartsWith("Misfits.Views", StringComparison.Ordinal) == true ? of.GetType().GetProperties(BindingFlags.Public | BindingFlags.Instance).Where(part => part.GetIndexParameters().Length == 0).Select(part => part.GetValue(of)) : [];
        foreach (Line within in parts.SelectMany(part => LinesIn(part, seen))) yield return within;
    }
}
