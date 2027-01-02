using Misfits.Core;
using Misfits.Events;
using Misfits.Relics;
using Misfits.TestCompany;
using Misfits.Units;
using Xunit;

namespace Misfits.Views.Tests;

/// <summary>The Journal's chapters: all that can be found, each thing in its place.</summary>
public sealed class JournalTests
{
    private static readonly Reading Game = Company.New().Now;

    [Theory]
    [MemberData(nameof(Chapters))]
    public void EachThingLiesInOneSectionUnderANameOfItsOwn(JournalChapter chapter)
    {
        JournalContents contents = Game.Journal(chapter);
        Assert.Equal(contents.Entries.Count, contents.Entries.Select(entry => entry.What).Distinct().Count());
        Assert.Equal(Enumerable.Range(0, contents.Sections.Count), contents.Entries.Select(entry => entry.Section).Distinct().Order());
    }

    /// <summary>What a fact adds has to be a name that the chapter knows, or it is lost.</summary>
    [Fact]
    public void EveryEventRelicAndFaceIsInItsChapter()
    {
        Assert.Equal(Game.Defs<Event>().Select(one => one.Key.Name).Order(StringComparer.Ordinal), Whats(JournalChapter.Events));
        Assert.Equal(Game.Defs<RelicThing>().Select(one => one.Key.Name).Order(StringComparer.Ordinal), Whats(JournalChapter.Relics));
        Assert.Equal(Game.Defs<Look>().Select(one => one.Key.Name).Order(StringComparer.Ordinal), Whats(JournalChapter.People));
    }

    /// <summary>What a whole year of a large company finds is all known to the book.</summary>
    [Fact]
    public void WhateverAYearFindsIsInTheBook()
    {
        HashSet<string> known = [.. JournalChapters.All.SelectMany(chapter => Game.Journal(chapter).Entries).SelectMany(entry => entry.Names)];
        Testing.TestGame game = FullFort.New();
        List<string> found = [];
        for (int week = 0; week < 6; week++) found.AddRange(game.Must(new Week.EndWeek()).SelectMany(fact => Found.By(game.Now, fact)));
        Assert.NotEmpty(found);
        Assert.Equal([], found.Except(known));
    }

    public static TheoryData<JournalChapter> Chapters() => [.. JournalChapters.All];

    private static IEnumerable<string> Whats(JournalChapter chapter) => Game.Journal(chapter).Entries.Select(entry => entry.What).Order(StringComparer.Ordinal);
}
