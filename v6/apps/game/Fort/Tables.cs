using System.Collections.Concurrent;
using System.Text.Json;
using Misfits.Media;

namespace Misfits.Game.Fort;

/// <summary>The tables that come with the pictures: where on a picture something is, and how large. Each is read once; they may be asked from several threads.</summary>
public sealed class Tables(IMediaSource media)
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);
    private readonly ConcurrentDictionary<(Type, string), object> _read = [];

    public T Read<T>(string key) where T : class =>
        (T)_read.GetOrAdd((typeof(T), key), _ => JsonSerializer.Deserialize<T>((media.Find(key) ?? throw new FileNotFoundException($"There is no table {key}.")).Read(), Options)!);
}
