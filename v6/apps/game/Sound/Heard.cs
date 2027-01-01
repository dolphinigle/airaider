using Misfits.Media;

namespace Misfits.Game.Sound;

/// <summary>What is heard of something played: by its moment, by its sound, by somebody's voice. What is skipped is silent.</summary>
public sealed class Heard(SoundPlayer player, IMediaSource files)
{
    private readonly Dictionary<string, string> _moments = SoundTables.Moments(files).ToDictionary(one => one.Key, one => one.Sound);
    private readonly Dictionary<string, BlowSound> _blows = SoundTables.Blows(files).ToDictionary(one => one.Key);
    private readonly Dictionary<string, LandSounds> _lands = SoundTables.Lands(files).ToDictionary(one => one.Key);
    private readonly Dictionary<string, FlyingSound> _flying = SoundTables.Flying(files).ToDictionary(one => one.Key);
    private readonly Dictionary<string, CheckSound> _checks = SoundTables.Checks(files).ToDictionary(one => one.Key);

    /// <summary>It runs to its end at once: nothing of it is heard.</summary>
    public bool IsSkipping { get; set; }

    public BlowSound? Blow(string blow) => _blows.GetValueOrDefault(blow);
    /// <summary>What one hears around the fort.</summary>
    public IEnumerable<string> OfLand(string land, string season) => _lands.GetValueOrDefault($"{land}/{season}") is { } there ? there.Air.Concat(there.Life).Concat(there.Far) : [];
    /// <param name="skill">"roguery".</param>
    public CheckSound Check(string skill) => _checks[skill];
    public FlyingSound? Flying(string what) => _flying.GetValueOrDefault(what);

    /// <param name="moment">"squad-leaves": a row of content/sound/moments.json.</param>
    public void At(string moment, float volume = 1)
    {
        if (!IsSkipping) player.Play(_moments[moment], volume);
    }

    /// <param name="sound">None: it is silent.</param>
    public void Play(string? sound, float volume = 1, float pitch = 1)
    {
        if (sound is not null && !IsSkipping) player.Play(sound, volume, pitch);
    }

    /// <param name="voice">None: nobody has recorded it.</param>
    public void Say(string? voice, string kind, bool cutsIn = false)
    {
        if (voice is not null && !IsSkipping) player.Say(voice, kind, cutsIn);
    }

    /// <summary>Until its end. None while it is skipped.</summary>
    public Loop? Run(string sound, float volume) => IsSkipping ? null : player.Run(sound, volume);

    public SoundRow? About(string sound) => player.About(sound);
}
