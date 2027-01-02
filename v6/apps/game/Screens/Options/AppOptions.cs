using System.Text.Json;
using Godot;
using Misfits.Game.Sound;

namespace Misfits.Game.Screens.Options;

/// <summary>How the player wants the app itself, whatever game is open. What is asked of one game lies in that game.</summary>
/// <param name="Everything">How loud, from 0 to 100, as the others. It holds for all of them together.</param>
/// <param name="Surroundings">The wind, the birds, the people at work.</param>
/// <param name="NamesMusic">What is playing is written beside the cards.</param>
/// <param name="HasMadeSomebody">They were told once what the points for a person of their own are for. Nobody is asked for it.</param>
internal sealed record AppOptions(int Everything = AppOptions.UsualVolume, int Music = AppOptions.UsualVolume, int Effects = AppOptions.UsualVolume, int Voices = AppOptions.UsualVolume,
    int Surroundings = AppOptions.UsualVolume, bool NamesMusic = true, bool IsFullScreen = false, bool HasMadeSomebody = false)
{
    /// <summary>At the first start: loud enough, and there is room above it.</summary>
    public const int UsualVolume = 80;
}

/// <summary>The options in their file. A change holds at once and is written at once: nobody has to press "Apply".</summary>
internal sealed class KeptOptions
{
    private readonly string _path;

    public KeptOptions(string path)
    {
        _path = path;
        try { Now = JsonSerializer.Deserialize<AppOptions>(File.ReadAllBytes(path)) ?? Now; }
        catch (Exception fault) when (fault is IOException or UnauthorizedAccessException or JsonException) { } // Then it is as at the first start.
    }

    public AppOptions Now { get; private set; } = new();

    public event Action? Changed;

    public void Set(AppOptions options)
    {
        if (options == Now) return;
        Now = options;
        Changed?.Invoke();
        try { File.WriteAllBytes(_path, JsonSerializer.SerializeToUtf8Bytes(options)); }
        catch (Exception fault) when (fault is IOException or UnauthorizedAccessException) { } // They hold until the app is closed.
    }

    public void ApplyTo(SoundPlayer sounds)
    {
        foreach ((Volume of, int level) in new[] { (Volume.Main, Now.Everything), (Volume.Music, Now.Music), (Volume.Effects, Now.Effects), (Volume.Voices, Now.Voices), (Volume.Ambience, Now.Surroundings) }) sounds.Set(of, level / 100f);
    }

    /// <summary>Out of the full screen it is as the app opens. A window the player has pulled to another size keeps it.</summary>
    public void ApplyToWindow()
    {
        bool isFull = DisplayServer.WindowGetMode() is DisplayServer.WindowMode.Fullscreen or DisplayServer.WindowMode.ExclusiveFullscreen;
        if (isFull != Now.IsFullScreen) DisplayServer.WindowSetMode(Now.IsFullScreen ? DisplayServer.WindowMode.Fullscreen : DisplayServer.WindowMode.Maximized);
    }
}
