using System.Collections.Concurrent;
using System.Text.Json;
using Misfits.Media;

namespace Misfits.Game.Pictures;

/// <summary>The tables that come with the pictures: where on a picture something is, and how large. Each is read once; they may be asked from several threads.</summary>
public sealed class Tables(IMediaSource media)
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);
    private readonly ConcurrentDictionary<(Type, string), object?> _read = [];

    public T Read<T>(string key) where T : class => Find<T>(key) ?? throw new FileNotFoundException($"There is no table {key}.");

    /// <summary>Null: this picture has none.</summary>
    public T? Find<T>(string key) where T : class =>
        (T?)_read.GetOrAdd((typeof(T), key), _ => media.Find(key) is { } file ? JsonSerializer.Deserialize<T>(file.Read(), Options) : null);
}
