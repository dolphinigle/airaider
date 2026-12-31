namespace Misfits.Media;

/// <summary>What was made in play. The files are called by their checksum; which one is meant by a key stands in the save.</summary>
public sealed class DrawnFiles(string folder) : IMediaSource
{
    /// <summary>Key → checksum, of the company that is open.</summary>
    public IReadOnlyDictionary<string, string> Names { get; set; } = new Dictionary<string, string>();

    public MediaFile? Find(string key)
    {
        if (!Names.TryGetValue(key, out var sum) || Path.Combine(folder, sum) is var path && !File.Exists(path))
            return null;
        var bytes = File.ReadAllBytes(path);
        var (width, height) = Shape.Of(bytes);
        return new MediaFile(width, height, () => bytes);
    }
}
