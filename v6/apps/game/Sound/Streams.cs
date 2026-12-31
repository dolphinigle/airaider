using System.Collections.Concurrent;
using Godot;
using Misfits.Media;

namespace Misfits.Game.Sound;

/// <summary>
/// The recordings that are open. Godot keeps them as small as they are in the file and unpacks while it plays. What was used longest ago
/// goes when they take too much room.
/// </summary>
internal sealed class Streams(IMediaSource files, long most = 32_000_000)
{
    private sealed record Open(AudioStreamOggVorbis Stream, long Bytes)
    {
        public long Used { get; set; }
    }

    private readonly Dictionary<string, Open> _open = [];
    private readonly HashSet<string> _coming = [];
    private readonly ConcurrentQueue<(string Key, AudioStreamOggVorbis? Stream, long Bytes)> _opened = new();
    private Task _fetching = Task.CompletedTask;
    private long _bytes, _clock;

    /// <summary>The recording if it is open; else it is fetched beside the game and will be.</summary>
    public AudioStreamOggVorbis? Get(string key)
    {
        if (_open.TryGetValue(key, out var open))
        {
            open.Used = ++_clock;
            return open.Stream;
        }
        if (_coming.Add(key))
            _fetching = _fetching.ContinueWith(_ => Fetch(key), TaskScheduler.Default); // one after another: each takes well under a millisecond
        return null;
    }

    /// <summary>Takes over what has come; called once a frame.</summary>
    public void Take()
    {
        while (_opened.TryDequeue(out var come))
        {
            // A file that is missing or broken stays among the coming, so that it is reported once and not tried each time.
            if (come.Stream is null)
                continue;
            _coming.Remove(come.Key);
            _open[come.Key] = new Open(come.Stream, come.Bytes) { Used = ++_clock };
            _bytes += come.Bytes;
        }
        while (_bytes > most && _open.Count > 1)
        {
            var (key, oldest) = _open.MinBy(o => o.Value.Used);
            _open.Remove(key);
            _bytes -= oldest.Bytes;
        }
    }

    private void Fetch(string key)
    {
        var bytes = files.Find(key)?.Read();
        var stream = bytes is null ? null : AudioStreamOggVorbis.LoadFromBuffer(bytes);
        if (stream is null)
            GD.PushError($"The sound {key} is missing or broken.");
        _opened.Enqueue((key, stream, bytes?.Length ?? 0));
    }
}
