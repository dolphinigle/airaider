using System.Text.Json;
using Misfits.Core;
using Misfits.Media;
using Misfits.Modules;
using Misfits.Testing;
using Misfits.Views;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>The Journal's pages: whatever can lie on them has its picture.</summary>
public sealed class JournalTests
{
    private readonly Reading _reading = new TestGame(GameModules.All()).Now;

    [Fact]
    public void EverythingInItHasItsPicture()
    {
        LooseFiles files = new(SetTable.Read(Path.Combine(TestGame.Folder, "..", "tools", "media", "sets.json")));
        Assert.SkipUnless(files.Find("journal/book") is not null, "The pictures aren't on this PC.");
        IEnumerable<string> pictures = from chapter in JournalChapters.All
                                       from entry in _reading.Journal(chapter).Entries
                                       from part in entry.Parts.Count == 0 ? [null] : entry.Parts.Select(part => (string?)part)
                                       select entry.PictureOf(part);
        Assert.Equal([], pictures.OfType<string>().Distinct().Where(picture => files.Find(picture) is null).Take(20));
    }

    [Fact]
    public void EverySignInItIsDrawn()
    {
        using FileStream file = File.OpenRead(Path.Combine(TestGame.Folder, "..", "tools", "media", "names", "icons.json"));
        HashSet<string> drawn = [.. JsonSerializer.Deserialize<Dictionary<string, string>>(file)!.Keys];
        IEnumerable<string> signs = JournalChapters.All.Select(chapter => _reading.Journal(chapter))
            .SelectMany(contents => contents.Sections.Select(section => section.Sign).Concat(contents.Entries.SelectMany(entry => new[] { entry.Picture is null ? entry.Sign : null, entry.Topic?.Sign }))).OfType<string>();
        // The types of enemies are a set of their own.
        Assert.Equal([], signs.Distinct().Where(sign => !sign.StartsWith("types/", StringComparison.Ordinal)).Except(drawn));
    }
}
