using Misfits.Core;

namespace Misfits.Content;

/// <summary>The content folder on the disk: rows, numbers and scenarios. The words lie beside them and are read by Texts.</summary>
public static class ContentFolder
{
    public const string Texts = "text", Scenarios = "scenarios";

    public static ContentFiles Read(string folder, string? scenario = null) => new(
        Files(folder, path => !path.StartsWith(Texts + "/", StringComparison.Ordinal) && !path.StartsWith(Scenarios + "/", StringComparison.Ordinal)),
        scenario is null ? ContentFiles.None.Scenario : Files(Path.Combine(folder, Scenarios, scenario), _ => true));

    /// <summary>The names of files use a stroke on every system, so a path is the same on Windows and Linux.</summary>
    internal static IEnumerable<string> PathsIn(string folder) => Directory.EnumerateFiles(folder, "*.json*", SearchOption.AllDirectories)
        .Select(file => Path.GetRelativePath(folder, file).Replace(Path.DirectorySeparatorChar, '/'))
        .Order(StringComparer.Ordinal);

    private static Dictionary<string, ReadOnlyMemory<byte>> Files(string folder, Func<string, bool> isWanted) =>
        PathsIn(folder).Where(isWanted).ToDictionary(path => path, path => (ReadOnlyMemory<byte>)File.ReadAllBytes(Path.Combine(folder, path)));
}
