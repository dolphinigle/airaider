using System.Text.Json;
using System.Text.RegularExpressions;

namespace Misfits.Media;

/// <summary>One set of finished files.</summary>
/// <param name="Set">The first part of its keys.</param>
/// <param name="Group">The packs it goes into, together with the other sets of that group.</param>
public sealed record MediaSet(string Set, string Group, IReadOnlyList<SetFiles> From);

/// <summary>Where files of a set lie and what they are called in the game.</summary>
/// <param name="Folder">Begins with one of the table's places.</param>
/// <param name="Files">Which files, as a pattern over the path below the folder.</param>
/// <param name="Key">The key made from the pattern's groups: <c>$1</c>, <c>$2</c>.</param>
/// <param name="Names">In place of <paramref name="Key"/>, where the files' own names say nothing: a list beside the table, name → file, that fills in <c>$1</c>.</param>
/// <param name="Small">Whether each picture also gets a copy a quarter as wide and high.</param>
public sealed record SetFiles(string Folder, string Files, string Key, string? Names = null, bool Small = false);

/// <summary>A file under the name it has in the game.</summary>
public readonly record struct Named(string Key, string Path, bool Small = false);

/// <summary>sets.json: the only place that knows in which folders the finished pictures and sounds lie.</summary>
public sealed class SetTable
{
    private static readonly JsonSerializerOptions Form = new(JsonSerializerDefaults.Web)
    {
        UnmappedMemberHandling = System.Text.Json.Serialization.JsonUnmappedMemberHandling.Disallow,
        RespectNullableAnnotations = true,
        RespectRequiredConstructorParameters = true,
        ReadCommentHandling = JsonCommentHandling.Skip,
    };

    private readonly string _home;
    private readonly IReadOnlyDictionary<string, string> _places;

    private SetTable(string home, Written written)
    {
        _home = home;
        _places = written.Places;
        Sets = written.Sets;
    }

    private sealed record Written(IReadOnlyDictionary<string, string> Places, IReadOnlyList<MediaSet> Sets);

    public IReadOnlyList<MediaSet> Sets { get; }

    public static SetTable Read(string path) =>
        new(Path.GetDirectoryName(Path.GetFullPath(path))!, JsonSerializer.Deserialize<Written>(File.ReadAllText(path), Form)!);

    /// <summary>Every file of a set, sorted by key. Two files with one key, or a key in the wrong form, stop everything.</summary>
    public IReadOnlyList<Named> List(MediaSet set)
    {
        var found = new SortedDictionary<string, Named>(StringComparer.Ordinal);
        foreach (var from in set.From)
            foreach (var file in Look(from))
            {
                if (!Keys.IsKey(file.Key) || Keys.SetOf(file.Key) != set.Set)
                    throw new InvalidDataException($"{file.Path} would be called \"{file.Key}\", which is no key of the set {set.Set}.");
                if (!found.TryAdd(file.Key, file))
                    throw new InvalidDataException($"Two files are called {file.Key}: {found[file.Key].Path} and {file.Path}.");
            }
        return [.. found.Values];
    }

    private IEnumerable<Named> Look(SetFiles from)
    {
        var cut = from.Folder.IndexOf('/');
        var folder = Path.GetFullPath(Path.Combine(_home, _places[from.Folder[..cut]], from.Folder[(cut + 1)..]));
        if (from.Names is { } list)
        {
            var names = JsonSerializer.Deserialize<Dictionary<string, string>>(File.ReadAllText(Path.Combine(_home, list)))!;
            return names.Select(n => new Named(from.Key.Replace("$1", n.Key), Path.Combine(folder, from.Files.Replace("$1", n.Value)), from.Small));
        }
        var pattern = new Regex($"^(?:{from.Files})$", RegexOptions.CultureInvariant);
        return Directory.EnumerateFiles(folder, "*", SearchOption.AllDirectories)
            .Select(path => (path, match: pattern.Match(Path.GetRelativePath(folder, path).Replace('\\', '/'))))
            .Where(f => f.match.Success)
            .Select(f => new Named(f.match.Result(from.Key), f.path, from.Small));
    }
}
