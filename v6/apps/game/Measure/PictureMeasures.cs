using System.Diagnostics;
using Godot;
using Misfits.Game.Pictures;
using Misfits.Media;

namespace Misfits.Game.Measure;

/// <summary>Questions 1 to 5, 7 and 8: opening, handing over, memory, the full fort, a page of the Journal, the indexes.</summary>
internal sealed class PictureMeasures
{
    private const string LargestPiece = "fort/shared/ground3", LargestLayer = "land/volcanic/winter-front", Room = "fort/rooms/kitchen-t3";
    private readonly List<(PictureLoader Loader, List<IDisposable> Held)> _open = [];
    private readonly Measuring _at;
    private readonly PackedFiles _files;
    private readonly List<string> _keys;

    public PictureMeasures(Measuring at, PackedFiles files)
    {
        (_at, _files) = (at, files);
        _keys = [.. _files.Keys.Order(StringComparer.Ordinal)];
    }

    public async Task All()
    {
        Indexes();
        Opening();
        await HandingOver();
        await Memory();
        await Walk();
        foreach (var limits in new[] { PictureLimits.Usual, PictureLimits.Weak })
            foreach (var drawn in new[] { 0.2f, 0.3f, 0.45f, 0.55f, 0.8f, 1.1f })
                await Fort(drawn, limits);
        await Journal();
        await Icons();
    }

    private void Indexes()
    {
        var start = Stopwatch.GetTimestamp();
        using var again = new PackedFiles(MediaHere.Packs);
        _at.Say($"8 the indexes of {_keys.Count} files: read in {Stopwatch.GetElapsedTime(start).TotalMilliseconds:0} ms");
    }

    private void Opening()
    {
        foreach (var key in new[] { Keys("rooms/").First(), "events/e0002-1", Room, LargestLayer, LargestPiece, Keys("figures/people/").First(), Keys("curios/").First() })
        {
            var file = _files.Find(key)!;
            var times = Enumerable.Range(0, 5).Select(_ =>
            {
                var start = Stopwatch.GetTimestamp();
                using var image = new Image();
                image.LoadWebpFromBuffer(file.Read());
                return Stopwatch.GetElapsedTime(start).TotalMilliseconds;
            }).Order().ToList();
            var prepare = Stopwatch.GetTimestamp();
            using var ready = Opener.Open(_files, new Copy(key, 1));
            _at.Say($"1 open {key} {file.Width}x{file.Height}: {times[2]:0} ms, with everything {Stopwatch.GetElapsedTime(prepare).TotalMilliseconds:0} ms");
        }
    }

    private async Task HandingOver()
    {
        foreach (var (key, times, every) in new[] { (Room, 1, 1), (Room, 2, 1), (Room, 4, 1), (LargestLayer, 1, 10), (LargestPiece, 1, 10) })
        {
            using var image = Opener.Open(_files, new Copy(key, 1))!;
            await _at.Wait(0.3);
            _at.Frames.Take();
            var made = new List<Texture2D>();
            var longest = 0.0;
            for (var frame = 0; frame < 20 * every; frame += every)
            {
                var start = Stopwatch.GetTimestamp();
                for (var i = 0; i < times; i++)
                    made.Add(ImageTexture.CreateFromImage(image));
                longest = Math.Max(longest, Stopwatch.GetElapsedTime(start).TotalMilliseconds);
                for (var i = 0; i < every; i++)
                    await _at.Frame();
                while (made.Count > 8)
                {
                    made[0].Dispose();
                    made.RemoveAt(0);
                }
            }
            _at.Say($"2/3 hand over {times} x {key} ({times * 4e-6 * image.GetWidth() * image.GetHeight():0.0} MB) every {every}. frame, 20 times: at most {longest:0.0} ms of our time; {_at.Frames.Take()}");
            made.ForEach(t => t.Dispose());
        }
    }

    private async Task Memory()
    {
        await _at.Wait(0.5);
        GC.Collect();
        var before = Taken();
        var loader = Loader(PictureLimits.Usual);
        Hold(loader, Keys("fort/rooms/").Take(100), 1);
        await _at.Until(() => loader.IsComplete);
        await _at.Wait(0.5);
        GC.Collect();
        var after = Taken();
        _at.Say($"4 100 rooms: the loader counts {loader.Bytes / 1e6:0} MB; the card {(after.Card - before.Card) / 1e6:0} MB more, ordinary memory {(after.Ordinary - before.Ordinary) / 1e6:0} MB more");
        await Empty();
        var left = Taken();
        _at.Say($"4 all let go: the card {(left.Card - before.Card) / 1e6:0} MB more than before, ordinary memory {(left.Ordinary - before.Ordinary) / 1e6:0} MB");
    }

    private static (double Card, double Ordinary) Taken()
    {
        using var me = Process.GetCurrentProcess();
        return (RenderingServer.GetRenderingInfo(RenderingServer.RenderingInfo.TextureMemUsed), me.WorkingSet64);
    }

    public async Task Walk()
    {
        var loader = Loader(PictureLimits.Usual);
        _at.Frames.Take();
        var rooms = Keys("rooms/").ToList();
        var people = Keys("figures/people/").Take(3).Concat(Keys("figures/enemies/")).Concat(Keys("enemies/")).ToList();
        var start = Stopwatch.GetTimestamp();
        var first = loader.Fetch([.. people.Take(3), .. rooms.Take(2)], 1);
        var rest = loader.Fetch([.. rooms.Skip(2), .. Keys("curios/"), .. people.Skip(3)], 1);
        var splashes = loader.Fetch(Keys("people/").Where(k => k.EndsWith("splash", StringComparison.Ordinal)).Take(3), 0.7f);
        await _at.Until(() => first.Missing == 0);
        var two = Stopwatch.GetElapsedTime(start).TotalMilliseconds;
        await _at.Until(() => rest.Missing + splashes.Missing == 0);
        _at.Say($"1 a whole walk, {loader.Bytes / 1e6:0} MB: the squad and two rooms after {two:0} ms, everything after {Stopwatch.GetElapsedTime(start).TotalMilliseconds:0} ms; {_at.Frames.Take()}");
        await Empty();
    }

    /// <summary>The fort with as many rooms and people as fit on the screen when a room is drawn at this size.</summary>
    private async Task Fort(float drawn, PictureLimits limits)
    {
        var loader = Loader(limits);
        var land = Keys("land/volcanic/").Where(k => k.Contains("winter") || k.Contains("deep")).ToList();
        var pieces = Keys("fort/t6/").Where(k => !k.EndsWith('w')).Concat(Keys("fort/shared/")).ToList();
        var across = (int)Math.Ceiling(1920 / (1774 * drawn)) + 1;
        var down = (int)Math.Ceiling(1080 / (887 * drawn)) + 1;
        var rooms = Keys("fort/rooms/").Where(k => k.EndsWith("-t4", StringComparison.Ordinal)).Take(across * down).ToList();
        var people = Keys("figures/people/").Take(rooms.Count * 2).ToList();
        _at.Frames.Take();
        var start = Stopwatch.GetTimestamp();
        Hold(loader, land, Math.Min(1, drawn * 1.2f));
        Hold(loader, pieces, drawn);
        Hold(loader, rooms, drawn);
        Hold(loader, people, drawn * 0.8f);
        Hold(loader, Keys("decorations/").Take(rooms.Count), drawn * 0.8f);
        await _at.Until(() => loader.IsComplete);
        _at.Say($"5 the fort, rooms {1774 * drawn:0} wide, limit {limits.Open / 1e6:0} MB: {rooms.Count} rooms, {people.Count} people, {land.Count} layers, {pieces.Count} pieces: {loader.Bytes / 1e6:0} MB, whole after {Stopwatch.GetElapsedTime(start).TotalMilliseconds:0} ms; {_at.Frames.Take()}");
        await Empty();
    }

    private async Task Journal()
    {
        var loader = Loader(PictureLimits.Weak);
        _at.Frames.Take();
        Hold(loader, Keys("events/").Take(12), 0.25f);
        _at.Say($"7 a page of 12 events: there after {await _at.Until(() => loader.IsComplete):0} ms; {_at.Frames.Take()}");
        await Empty();
        loader = Loader(PictureLimits.Weak);
        Hold(loader, Keys("people/").Where(k => k.EndsWith("face-1", StringComparison.Ordinal)).Take(40), 0.4f);
        _at.Say($"7 a page of 40 faces: there after {await _at.Until(() => loader.IsComplete):0} ms; {_at.Frames.Take()}");
        await Empty();
    }

    private async Task Icons()
    {
        var loader = Loader(PictureLimits.Weak);
        _at.Frames.Take();
        Hold(loader, Keys("icons/"), 0.2f);
        _at.Say($"part 3: all icons, {loader.Bytes / 1e6:0} MB, there after {await _at.Until(() => loader.IsComplete):0} ms, then {loader.Bytes / 1e6:0} MB; {_at.Frames.Take()}");
        await Empty();
    }

    private PictureLoader Loader(PictureLimits limits)
    {
        var loader = new PictureLoader(_files, limits);
        _at.AddChild(loader);
        _open.Add((loader, []));
        return loader;
    }

    private void Hold(PictureLoader loader, IEnumerable<string> keys, float drawn) =>
        _open.Find(o => o.Loader == loader).Held.AddRange(keys.Select(key => loader.Show(key, drawn)));

    private async Task Empty()
    {
        foreach (var (loader, held) in _open)
        {
            held.ForEach(h => h.Dispose());
            loader.QueueFree();
        }
        _open.Clear();
        await _at.Wait(0.3);
        GC.Collect();
        GC.WaitForPendingFinalizers();
        await _at.Wait(0.3);
    }

    private IEnumerable<string> Keys(string start) => _keys.Where(key => key.StartsWith(start, StringComparison.Ordinal));
}
