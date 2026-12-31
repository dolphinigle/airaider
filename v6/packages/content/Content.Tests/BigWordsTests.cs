using Xunit;

namespace Misfits.Content.Tests;

public sealed class BigWordsTests : IDisposable
{
    private readonly string _folder = Directory.CreateTempSubdirectory("misfits-big-").FullName;

    public BigWordsTests()
    {
        string kind = Path.Combine(_folder, "big/en/units/lines");
        Directory.CreateDirectory(kind);
        File.WriteAllText(Path.Combine(kind, "bard.json"), """
            {
              "week/healed": {"man": [["Good as new!", "pleased"], ["Ow. \"Ow!\" Better.", "sighing"]]},
              "week/hired": {"man": [["Where do I sleep?"]]}
            }
            """);
    }

    public void Dispose() => Directory.Delete(_folder, recursive: true);

    [Fact]
    public void OneTextIsFoundInItsFile()
    {
        BigWords words = new(_folder, "en");
        Assert.Equal("Where do I sleep?", words.Find<Dictionary<string, string[][]>>("units/lines/bard", "week/hired")!["man"][0][0]);
        Assert.Equal("Ow. \"Ow!\" Better.", words.Find<Dictionary<string, string[][]>>("units/lines/bard", "week/healed")!["man"][1][0]);
        Assert.Equal(["week/healed", "week/hired"], words.All<Dictionary<string, string[][]>>("units/lines/bard").Keys.Order());
    }

    [Fact]
    public void WhatIsNotThereIsNothing()
    {
        BigWords words = new(_folder, "en");
        Assert.Null(words.Find<string>("units/lines/bard", "week/lost"));
        Assert.Null(words.Find<string>("units/lines/nobody", "week/healed"));
        Assert.Null(new BigWords(_folder, "de").Find<string>("units/lines/bard", "week/healed"));
        Assert.Empty(words.All<string>("units/lines/nobody"));
    }

    [Fact]
    public void TheFilesOfAKindAreListed()
    {
        Assert.Equal(["units/lines/bard"], new BigWords(_folder, "en").FilesOf("units/lines"));
        Assert.Empty(new BigWords(_folder, "en").FilesOf("units/stories"));
    }

    [Fact]
    public void BigWordsAreNoRows() => Assert.Empty(ContentFolder.Read(_folder).Base);
}
