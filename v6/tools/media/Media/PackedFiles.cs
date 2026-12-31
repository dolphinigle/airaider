using Microsoft.Win32.SafeHandles;

namespace Misfits.Media;

/// <summary>The packs of a finished game. All places are read once into one table; a file is then one look-up and one read.</summary>
public sealed class PackedFiles : IMediaSource, IDisposable
{
    private readonly Dictionary<string, (SafeFileHandle Pack, Entry Entry)> _files = [];
    private readonly List<SafeFileHandle> _packs = [];

    public PackedFiles(string folder)
    {
        foreach (var index in Directory.GetFiles(folder, "*.index"))
        {
            var pack = File.OpenHandle(Path.ChangeExtension(index, ".pack"), options: FileOptions.RandomAccess);
            _packs.Add(pack);
            foreach (var (key, entry) in Pack.Lines(index))
                _files.Add(key, (pack, entry));
        }
    }

    public IEnumerable<string> Keys => _files.Keys;

    public MediaFile? Find(string key) =>
        _files.TryGetValue(key, out var file) ? new MediaFile(file.Entry.Width, file.Entry.Height, () => Read(key, file.Pack, file.Entry)) : null;

    public void Dispose() => _packs.ForEach(pack => pack.Dispose());

    private static byte[] Read(string key, SafeFileHandle pack, Entry entry)
    {
        var bytes = new byte[entry.Length];
        for (var read = 0; read < bytes.Length;)
        {
            var more = RandomAccess.Read(pack, bytes.AsSpan(read), entry.Place + read);
            read += more > 0 ? more : throw new EndOfStreamException($"The pack ends before {key} does.");
        }
        return bytes;
    }
}
