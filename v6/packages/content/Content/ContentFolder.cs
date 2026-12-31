using System.Security.Cryptography;
using System.Text;
using Misfits.Core;

namespace Misfits.Content;

/// <summary>The content folder on the disk: rows, numbers and scenarios. The words lie beside them and are read by Texts and BigWords.</summary>
public static class ContentFolder
{
    public const string Texts = "text", Big = "big", Scenarios = "scenarios";
    private static readonly string[] NoRows = [Texts + "/", Big + "/", Scenarios + "/"];

    public static ContentFiles Read(string folder, string? scenario = null) => new(
        Files(folder, path => !NoRows.Any(other => path.StartsWith(other, StringComparison.Ordinal))),
        scenario is null ? ContentFiles.None.Scenario : Files(Path.Combine(folder, Scenarios, scenario), _ => true));

    /// <summary>Another number when any row or number is another: a save says which content it was played with.</summary>
    public static string Fingerprint(ContentFiles files)
    {
        using IncrementalHash hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
        foreach (var layer in new[] { files.Base, files.Scenario })
            foreach ((string path, ReadOnlyMemory<byte> file) in layer.OrderBy(one => one.Key, StringComparer.Ordinal))
            {
                hash.AppendData(Encoding.UTF8.GetBytes($"{path} {file.Length}\n"));
                hash.AppendData(file.Span);
            }
        return Convert.ToHexStringLower(hash.GetHashAndReset())[..16];
    }

    /// <summary>The names of files use a stroke on every system, so a path is the same on Windows and Linux.</summary>
    internal static IEnumerable<string> PathsIn(string folder) => Directory.EnumerateFiles(folder, "*.json*", SearchOption.AllDirectories)
        .Select(file => Path.GetRelativePath(folder, file).Replace(Path.DirectorySeparatorChar, '/'))
        .Order(StringComparer.Ordinal);

    private static Dictionary<string, ReadOnlyMemory<byte>> Files(string folder, Func<string, bool> isWanted) =>
        PathsIn(folder).Where(isWanted).ToDictionary(path => path, path => (ReadOnlyMemory<byte>)File.ReadAllBytes(Path.Combine(folder, path)));
}
