using Misfits.Media;

namespace Misfits.Packer;

/// <summary>A file that belongs into the packs.</summary>
public readonly record struct Wanted(Named File, string Group);

/// <summary>
/// Brings a folder of packs up to date. What is packed already stays where it is; changed and new files go to the end of their group's
/// last pack, and what is no longer wanted only leaves the index. So an update sends little, and the same packs with the same files
/// always give the same bytes.
/// </summary>
public sealed class Packer
{
    public const string SmallGroup = "small";
    private readonly string _folder;
    private readonly long _most;
    private readonly Func<byte[], byte[]> _quarter;
    private readonly List<Pack> _packs;
    private readonly HashSet<Pack> _changed = [], _own = [];

    public Packer(string folder, Func<byte[], byte[]> quarter, long most = 512_000_000)
    {
        _folder = Directory.CreateDirectory(folder).FullName;
        _most = most;
        _quarter = quarter;
        _packs = [.. Pack.All(folder)];
    }

    /// <summary>Megabytes by set, as the packs stand.</summary>
    public SortedDictionary<string, (int Files, long Bytes)> Sizes()
    {
        var sizes = new SortedDictionary<string, (int Files, long Bytes)>(StringComparer.Ordinal);
        foreach (var (key, entry) in _packs.SelectMany(p => p.Entries))
        {
            var (files, bytes) = sizes.GetValueOrDefault(Keys.SetOf(key));
            sizes[Keys.SetOf(key)] = (files + 1, bytes + entry.Length);
        }
        return sizes;
    }

    /// <summary>How much the packs will grow by these files, small copies left out.</summary>
    public long Growth(IEnumerable<Wanted> files)
    {
        var packed = _packs.SelectMany(p => p.Entries).ToDictionary(e => e.Key, e => e.Value.Length);
        return files.Select(w => (w.File.Key, new FileInfo(w.File.Path).Length)).Where(f => packed.GetValueOrDefault(f.Key) != f.Length).Sum(f => f.Length);
    }

    /// <summary>Packs exactly these files; returns how many were added or changed.</summary>
    public int Bring(IEnumerable<Wanted> files)
    {
        var wanted = files.OrderBy(w => w.Group, StringComparer.Ordinal).ThenBy(w => w.File.Key, StringComparer.Ordinal).ToList();
        var packed = _packs.SelectMany(p => p.Entries).ToDictionary(e => e.Key, e => e.Value);
        LeaveOut(wanted);
        var added = 0;
        // Reading and making small copies fill the time, so they run beside each other; the order in which files are added stays.
        foreach (var made in wanted.AsParallel().AsOrdered().WithDegreeOfParallelism(Math.Max(1, Environment.ProcessorCount - 1))
            .WithMergeOptions(ParallelMergeOptions.NotBuffered).SelectMany(w => Make(w, packed)))
        {
            Add(made);
            added++;
        }
        foreach (var pack in _changed)
            pack.WriteIndex();
        _changed.Clear();
        return added;
    }

    private readonly record struct Made(string Key, string Group, byte[] Bytes);

    /// <summary>What of a wanted file isn't in the packs yet: itself, its small copy, both or nothing.</summary>
    private IEnumerable<Made> Make(Wanted wanted, Dictionary<string, Entry> packed)
    {
        var bytes = File.ReadAllBytes(wanted.File.Path);
        var same = packed.TryGetValue(wanted.File.Key, out var old) && old.Length == bytes.Length && old.Sum == Entry.SumOf(bytes);
        if (!same)
            yield return new Made(wanted.File.Key, wanted.Group, bytes);
        var small = Keys.Small + wanted.File.Key;
        if (wanted.File.Small && !(same && packed.ContainsKey(small)))
            yield return new Made(small, SmallGroup, _quarter(bytes));
    }

    private void LeaveOut(List<Wanted> wanted)
    {
        var keep = wanted.Select(w => w.File.Key).Concat(wanted.Where(w => w.File.Small).Select(w => Keys.Small + w.File.Key)).ToHashSet();
        foreach (var pack in _packs)
            foreach (var key in pack.Entries.Keys.Where(key => !keep.Contains(key)).ToList())
            {
                pack.Entries.Remove(key);
                _changed.Add(pack);
            }
    }

    private void Add(Made made)
    {
        foreach (var pack in _packs.Where(p => p.Entries.Remove(made.Key)))
            _changed.Add(pack);
        var last = _packs.Where(p => p.Group == made.Group).MaxBy(p => p.Number);
        if (last is null || last.Length + made.Bytes.Length > _most)
            _packs.Add(last = Pack.New(_folder, made.Group, (last?.Number ?? 0) + 1));
        if (_own.Add(last))
            last.PartFromOlder();
        var (width, height) = Shape.Of(made.Bytes);
        var entry = new Entry(last.Length, made.Bytes.Length, width, height, Entry.SumOf(made.Bytes));
        using (var data = new FileStream(last.Data, FileMode.Append))
            data.Write(made.Bytes);
        last.Entries.Add(made.Key, entry);
        _changed.Add(last);
    }
}
