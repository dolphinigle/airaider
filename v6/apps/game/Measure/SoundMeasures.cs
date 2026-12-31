using System.Diagnostics;
using Godot;
using Misfits.Game.Sound;
using Misfits.Media;

namespace Misfits.Game.Measure;

/// <summary>Question 11: opening sounds from memory, and many at once.</summary>
internal sealed class SoundMeasures(Measuring at, IMediaSource files)
{
    public async Task All()
    {
        var rows = SoundTables.Sounds(files);
        var once = rows.Where(r => !r.Loop).ToList();
        var keys = once.SelectMany(r => r.Files).Distinct().ToList();
        var start = Stopwatch.GetTimestamp();
        var bytes = 0L;
        var longest = 0.0;
        foreach (var key in keys)
        {
            var one = Stopwatch.GetTimestamp();
            var file = files.Find(key)!.Read();
            bytes += file.Length;
            using var stream = AudioStreamOggVorbis.LoadFromBuffer(file);
            longest = Math.Max(longest, Stopwatch.GetElapsedTime(one).TotalMilliseconds);
        }
        at.Say($"11 open all {keys.Count} sounds that don't run on, {bytes / 1e6:0.0} MB: {Stopwatch.GetElapsedTime(start).TotalMilliseconds:0} ms, the longest {longest:0.0} ms");

        var player = new SoundPlayer(files);
        at.AddChild(player);
        player.Set(Volume.Main, 0.05f);
        await at.Wait(0.5);
        player.Fetch(once.Take(200).Select(r => r.Key));
        await at.Wait(1);
        at.Frames.Take();
        for (var wave = 0; wave < 20; wave++)
        {
            foreach (var row in once.Skip(wave * 10).Take(10))
                player.Play(row.Key);
            await at.Wait(0.1);
        }
        at.Say($"11 200 sounds in two seconds: {at.Frames.Take()}");

        var fires = rows.Where(r => r.Loop).Take(6).Select(r => player.Run(r.Key)!).ToList();
        await at.Wait(2);
        at.Say($"11 six loops, {fires.Count(f => f.Playing)} play: {at.Frames.Take()}");
        fires.ForEach(f => f.End());

        var music = new MusicPlayer(files);
        at.AddChild(music);
        start = Stopwatch.GetTimestamp();
        music.OnQuest("q268");
        at.Say($"11 a piece of music begins ({music.Piece?.Title}): {Stopwatch.GetElapsedTime(start).TotalMilliseconds:0.0} ms of our time");
        await at.Wait(1.5);
        at.Say($"11 with music: {at.Frames.Take()}");
        music.QueueFree();
        player.QueueFree();
    }
}
