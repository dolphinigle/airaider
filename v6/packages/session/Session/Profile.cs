using System.Text.Json;
using Misfits.Core;

namespace Misfits.Session;

/// <summary>Something the player has met, won or done for the first time in any game: "stock/goods/bread", in which company, and when.</summary>
public sealed record ProfileEntry(string What, string Company, int Week, DateTimeOffset At)
{
    /// <summary>The names its texts had then: "A" was Ilse. None: it needs none.</summary>
    public IReadOnlyDictionary<string, string>? With { get; init; }
}

/// <summary>What a kind of fact enters into the profile.</summary>
public sealed record ProfileRule(Type Fact, Func<Reading, Fact, IEnumerable<string>> Enters)
{
    /// <summary>The names that go into the profile along with it.</summary>
    public Func<Reading, Fact, IReadOnlyDictionary<string, string>?> With { get; init; } = (_, _) => null;

    public static ProfileRule On<T>(Func<Reading, T, IEnumerable<string>> enters) where T : Fact => new(typeof(T), (reading, fact) => enters(reading, (T)fact));
}

/// <summary>
/// What stays across all games, in a file of its own: collections, goals, achievements, won decorations. It is filled from the facts; a company
/// that ends takes nothing along, and an older save that is loaded takes nothing back.
/// </summary>
public sealed class Profile
{
    private readonly string _path;
    private readonly SortedDictionary<string, ProfileEntry> _all = new(StringComparer.Ordinal);

    private Profile(string path) => _path = path;

    public IReadOnlyCollection<ProfileEntry> All => _all.Values;
    public ProfileEntry? Find(string what) => _all.GetValueOrDefault(what);

    /// <summary>A broken file is set aside, never written over: somebody may still mend it.</summary>
    public static Profile Open(string path)
    {
        Profile profile = new(path);
        foreach (string file in new[] { path, SaveFile.Before(path) })
        {
            if (!File.Exists(file)) continue;
            try
            {
                foreach (ProfileEntry entry in JsonSerializer.Deserialize<ProfileEntry[]>(File.ReadAllBytes(file)) ?? []) profile._all.TryAdd(entry.What, entry);
                break;
            }
            catch (JsonException) { File.Move(file, file + ".broken", overwrite: true); }
        }
        return profile;
    }

    /// <summary>As on a computer where nobody has played. Only while no game is open: an open one writes the profile beside the screens.</summary>
    public void Forget()
    {
        _all.Clear();
        Write(Written());
    }

    /// <summary>Whether it was new.</summary>
    internal bool Enter(ProfileEntry entry) => _all.TryAdd(entry.What, entry);

    internal byte[] Written() => JsonSerializer.SerializeToUtf8Bytes(_all.Values);

    internal void Write(byte[] written)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(_path)!);
        File.WriteAllBytes(_path + ".new", written);
        if (File.Exists(_path)) File.Move(_path, SaveFile.Before(_path), overwrite: true);
        File.Move(_path + ".new", _path);
    }
}
