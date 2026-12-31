namespace Misfits.Media;

/// <summary>
/// The finished files where they were made, for a game that is being worked on: a new picture shows at the next start, without packing.
/// A set's folders are looked through when the first of its files is asked for. There are no small copies here.
/// </summary>
public sealed class LooseFiles(SetTable table) : IMediaSource
{
    private readonly Dictionary<string, Lazy<Dictionary<string, string>>> _sets = table.Sets.ToDictionary(
        set => set.Set,
        set => new Lazy<Dictionary<string, string>>(() => table.List(set).ToDictionary(f => f.Key, f => f.Path)));

    public MediaFile? Find(string key)
    {
        if (!_sets.TryGetValue(Keys.SetOf(key), out var set) || !set.Value.TryGetValue(key, out var path))
            return null;
        var (width, height) = ShapeOf(path);
        return new MediaFile(width, height, () => File.ReadAllBytes(path));
    }

    private static (int, int) ShapeOf(string path)
    {
        using var file = File.OpenRead(path);
        Span<byte> start = stackalloc byte[Shape.BytesNeeded];
        return Shape.Of(start[..file.ReadAtLeast(start, start.Length, throwOnEndOfStream: false)]);
    }
}
