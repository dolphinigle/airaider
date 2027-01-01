using System.Text.RegularExpressions;
using Misfits.Testing;
using Xunit;

namespace Misfits.Game.Tests;

/// <summary>The game's own files are where the code looks for them. The compiler doesn't know when one is moved.</summary>
public sealed partial class FilesTests
{
    [Fact]
    public void EveryFileTheCodeNamesIsThere()
    {
        string game = Path.GetFullPath(Path.Combine(TestGame.Folder, "..", "apps", "game"));
        string[] named = [.. from code in Directory.EnumerateFiles(game, "*.cs", SearchOption.AllDirectories)
                             where !code.Contains("/.godot/", StringComparison.Ordinal)
                             from Match match in Named().Matches(File.ReadAllText(code))
                             select match.Groups[1].Value];
        Assert.NotEmpty(named);
        Assert.Equal([], named.Distinct().Where(file => !File.Exists(Path.Combine(game, file))));
    }

    [GeneratedRegex("\"res://([^\"{}]+\\.[a-z]+)\"")]
    private static partial Regex Named();
}
