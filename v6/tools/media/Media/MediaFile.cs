namespace Misfits.Media;

/// <summary>One finished file. Its shape is known before it is read, so that nothing on a screen jumps when it opens. No picture: 0 × 0.</summary>
public sealed record MediaFile(int Width, int Height, Func<byte[]> Read);

/// <summary>Somewhere files come from: made in play, loose while building, packed.</summary>
public interface IMediaSource
{
    MediaFile? Find(string key);
}

/// <summary>Several sources as one; the first that has a file gives it.</summary>
public sealed class MediaFiles(params IReadOnlyList<IMediaSource> sources) : IMediaSource
{
    public MediaFile? Find(string key)
    {
        foreach (var source in sources)
            if (source.Find(key) is { } file)
                return file;
        return null;
    }
}
