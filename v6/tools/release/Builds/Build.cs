using System.Text.Json;
using System.Text.Json.Serialization;

namespace Misfits.Builds;

/// <summary>One build of the game as the list of its files. The PC at home and the starter compare builds by it.</summary>
public sealed record Build(string Version, IReadOnlyList<BuildFile> Files)
{
    public static Build Of(string version, string folder) => new(version,
        [.. Directory.EnumerateFiles(folder, "*", SearchOption.AllDirectories)
            .Select(file => BuildFile.Of(folder, file))
            .OrderBy(file => file.Path, StringComparer.Ordinal)]);

    public static Build Read(string json) =>
        JsonSerializer.Deserialize(json, BuildJson.Default.Build) ?? throw new JsonException("The list of a build is empty.");

    public string Write() => JsonSerializer.Serialize(this, BuildJson.Default.Build);
}

[JsonSerializable(typeof(Build))]
internal sealed partial class BuildJson : JsonSerializerContext;
