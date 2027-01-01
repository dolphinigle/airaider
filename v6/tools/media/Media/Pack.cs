using System.Globalization;
using System.Security.Cryptography;

namespace Misfits.Media;

/// <summary>Where a file lies in its pack.</summary>
public readonly record struct Entry(long Place, int Length, int Width, int Height, ulong Sum)
{
    public static ulong SumOf(ReadOnlySpan<byte> file) => BitConverter.ToUInt64(SHA256.HashData(file));
}

/// <summary>
/// One pack is two files: <c>events-07.pack</c>, the finished files one right after the other and unchanged,
/// and <c>events-07.index</c>, a line for each. Places stand only in the small file, so a changed picture changes little of the large one.
/// </summary>
public sealed class Pack
{
    private const string IndexEnding = ".index";
    private readonly string _path;

    private Pack(string path, SortedDictionary<string, Entry> entries)
    {
        _path = path;
        Entries = entries;
        Name = Path.GetFileName(path);
        Group = Name[..Name.LastIndexOf('-')];
        Number = int.Parse(Name[(Group.Length + 1)..], CultureInfo.InvariantCulture);
    }

    public string Name { get; }

    public string Group { get; }

    public int Number { get; }

    public SortedDictionary<string, Entry> Entries { get; }

    public string Data => _path + ".pack";

    public long Length => File.Exists(Data) ? new FileInfo(Data).Length : 0;

    /// <summary>Every pack of a folder, the same order each time.</summary>
    public static IReadOnlyList<Pack> All(string folder) =>
        [.. Directory.GetFiles(folder, "*" + IndexEnding).Order(StringComparer.Ordinal).Select(index => new Pack(index[..^IndexEnding.Length], Read(index)))];

    public static Pack New(string folder, string group, int number) =>
        new(Path.Combine(folder, $"{group}-{number:00}"), new SortedDictionary<string, Entry>(StringComparer.Ordinal));

    /// <summary>A file of its own, before anything is added: builds that were put up share the old one with these packs, and theirs must stay as it was sent.</summary>
    public void PartFromOlder()
    {
        if (!File.Exists(Data)) return;
        var beside = _path + ".new";
        File.Copy(Data, beside, overwrite: true);
        File.Move(beside, Data, overwrite: true);
    }

    /// <summary>Written beside the old one, then put in its place: whoever is interrupted keeps an index that is true.</summary>
    public void WriteIndex()
    {
        var beside = _path + ".new";
        File.WriteAllLines(beside, Entries.Select(e =>
            string.Create(CultureInfo.InvariantCulture, $"{e.Key} {e.Value.Place} {e.Value.Length} {e.Value.Width} {e.Value.Height} {e.Value.Sum:x16}")));
        File.Move(beside, _path + IndexEnding, overwrite: true);
    }

    private static SortedDictionary<string, Entry> Read(string index)
    {
        var entries = new SortedDictionary<string, Entry>(StringComparer.Ordinal);
        foreach (var (key, entry) in Lines(index))
            entries.Add(key, entry);
        return entries;
    }

    /// <summary>The lines of an index as they stand, for the game, which only wants to look them up.</summary>
    internal static IEnumerable<(string Key, Entry Entry)> Lines(string index)
    {
        foreach (var line in File.ReadLines(index))
        {
            var part = line.Split(' ');
            yield return (part[0], new Entry(
                long.Parse(part[1], CultureInfo.InvariantCulture),
                int.Parse(part[2], CultureInfo.InvariantCulture),
                int.Parse(part[3], CultureInfo.InvariantCulture),
                int.Parse(part[4], CultureInfo.InvariantCulture),
                ulong.Parse(part[5], NumberStyles.HexNumber, CultureInfo.InvariantCulture)));
        }
    }
}
