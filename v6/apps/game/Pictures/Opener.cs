using System.Collections.Concurrent;
using Godot;
using Misfits.Media;

namespace Misfits.Game.Pictures;

/// <summary>A picture that lies on the graphics card; none when its file is broken.</summary>
internal readonly record struct Opened(Copy Copy, Texture2D? Texture, long Bytes);

/// <summary>Reads and opens pictures beside the game. It always takes what is wanted most now, so nothing has to be called back.</summary>
internal sealed class Opener(IMediaSource files, int workers, long mostWaiting)
{
    private static readonly TimeSpan LongestClose = TimeSpan.FromSeconds(3);
    private readonly Lock _lock = new();
    private readonly HashSet<Copy> _busy = [];
    private readonly ConcurrentQueue<Opened> _done = new();
    private Queue<Copy> _wanted = new();
    private int _working;
    private long _waiting;

    /// <summary>What is wanted from now on, the most urgent first. Whatever isn't in it any more and hasn't begun is forgotten.</summary>
    public void Want(IEnumerable<Copy> wanted)
    {
        lock (_lock)
        {
            _wanted = new Queue<Copy>(wanted);
            Start();
        }
    }

    /// <summary>
    /// Nothing more is opened. It waits for the few that are under way: a picture that comes while Godot itself closes ends the game with a crash.
    /// </summary>
    public void Close()
    {
        Want([]);
        SpinWait.SpinUntil(() => { lock (_lock) return _working == 0; }, LongestClose);
        while (_done.TryDequeue(out var late))
            late.Texture?.Dispose();
    }

    public bool TryTake(out Opened opened)
    {
        if (!_done.TryDequeue(out opened))
            return false;
        lock (_lock)
        {
            _busy.Remove(opened.Copy);
            _waiting -= opened.Bytes;
            Start();
        }
        return true;
    }

    private void Start()
    {
        for (; _working < workers && _working < _wanted.Count; _working++)
            Task.Run(Work);
    }

    private void Work()
    {
        while (Next() is { } copy)
        {
            using var image = Open(files, copy);
            var bytes = image is null ? 0 : 4L * image.GetWidth() * image.GetHeight();
            // Handed over from here, not in a frame: there a layer of land (25 MB) or the rock under the fort (55 MB) would cost one or two.
            var texture = image is null ? null : ImageTexture.CreateFromImage(image);
            lock (_lock)
                _waiting += bytes;
            _done.Enqueue(new Opened(copy, texture, bytes));
        }
    }

    private Copy? Next()
    {
        lock (_lock)
        {
            while (_waiting < mostWaiting && _wanted.TryDequeue(out var copy))
                if (_busy.Add(copy))
                    return copy;
            _working--;
            return null;
        }
    }

    /// <summary>Reads and opens one picture and makes it ready; null when the file is broken.</summary>
    public static Image? Open(IMediaSource files, Copy copy)
    {
        var shrink = copy.Shrink;
        MediaFile? file = null;
        if (shrink >= 4 && (file = files.Find(Keys.Small + copy.Key)) is not null)
            shrink /= 4;
        file ??= files.Find(copy.Key)!;
        var image = new Image();
        if (image.LoadWebpFromBuffer(file.Read()) != Error.Ok)
        {
            GD.PushError($"The picture {copy.Key} can't be opened.");
            return null;
        }
        return Prepare(image, shrink);
    }

    /// <summary>Everything the graphics card would else have done on the main thread, or shown wrongly.</summary>
    private static Image Prepare(Image image, int shrink)
    {
        var cutOut = image.GetFormat() == Image.Format.Rgba8;
        if (!cutOut)
            image.Convert(Image.Format.Rgba8);
        if (!cutOut && shrink == 1)
            return image;
        var (width, height) = (image.GetWidth(), image.GetHeight());
        var points = image.GetData();
        image.Dispose();
        for (; shrink > 1; shrink /= 2)
        {
            points = Pixels.Halve(points, width, height);
            (width, height) = ((width + 1) / 2, (height + 1) / 2);
        }
        if (cutOut)
            Pixels.MendEdges(points, width, height);
        return Image.CreateFromData(width, height, false, Image.Format.Rgba8, points);
    }
}
