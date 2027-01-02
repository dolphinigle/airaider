using Godot;

namespace Misfits.Game.Sound;

/// <summary>What has a slider of its own in the options.</summary>
public enum Volume
{
    Main,
    Effects,
    Voices,
    Ambience,
    Music,
}

/// <summary>The ways a sound takes to the ear: Main with a limiter; in it Effects, Voices, Ambience (in it Sky) and Music.</summary>
internal sealed class Buses
{
    public const string Effects = "Effects", Voices = "Voices", Ambience = "Ambience", Sky = "Sky", Music = "Music";
    private const float OpenAir = 20_000, UnderARoof = 1_400, QuieterUnderARoof = 0.65f, MusicUnderATune = 0.3f;

    /// <summary>
    /// All ambience together lies about 10 LU under the music (D-1103 point 4375). Each comes at -23 LUFS, a land and a near room are about five at once (+7), the music
    /// comes at -19; with the sliders as they stand at first that leaves 14 to take away.
    /// </summary>
    private const float AmbienceUnderMusic = 0.2f;

    private readonly AudioEffectLowPassFilter _roof = new() { CutoffHz = OpenAir };
    private readonly Dictionary<Volume, float> _sliders = new() { [Volume.Main] = 0.5f, [Volume.Effects] = 1, [Volume.Voices] = 0.92f, [Volume.Ambience] = 0.8f, [Volume.Music] = 0.7f };
    private float _music = 1;

    public Buses()
    {
        AudioServer.AddBusEffect(0, new AudioEffectHardLimiter());
        Add(Effects, "Master");
        Add(Voices, "Master");
        Add(Ambience, "Master");
        Add(Sky, Ambience);
        Add(Music, "Master");
        AudioServer.AddBusEffect(AudioServer.GetBusIndex(Sky), _roof);
        foreach (var of in _sliders.Keys)
            Apply(of);
    }

    public bool VoicesAreOn
    {
        set => AudioServer.SetBusMute(AudioServer.GetBusIndex(Voices), !value);
    }

    /// <summary>0 = under the open sky, 1 = no sky in sight.</summary>
    public float Roof
    {
        set
        {
            _roof.CutoffHz = OpenAir * MathF.Pow(UnderARoof / OpenAir, value);
            SetVolume(Sky, Mathf.Lerp(1, QuieterUnderARoof, value));
        }
    }

    /// <summary>0 = the music has its place, 1 = it has stepped back for a tune.</summary>
    public float Tune
    {
        set
        {
            _music = Mathf.Lerp(1, MusicUnderATune, value);
            Apply(Volume.Music);
        }
    }

    /// <summary>From 0 to 1. Squared, so that the low half of a slider stays quiet.</summary>
    public void Set(Volume of, float value)
    {
        _sliders[of] = value;
        Apply(of);
    }

    private void Apply(Volume of)
    {
        var gain = _sliders[of] * _sliders[of] * (of switch { Volume.Music => _music, Volume.Ambience => AmbienceUnderMusic, _ => 1 });
        SetVolume(of == Volume.Main ? "Master" : of.ToString(), gain);
    }

    private static void Add(string name, string into)
    {
        var at = AudioServer.BusCount;
        AudioServer.AddBus(at);
        AudioServer.SetBusName(at, name);
        AudioServer.SetBusSend(at, into);
    }

    private static void SetVolume(string bus, float gain) => AudioServer.SetBusVolumeLinear(AudioServer.GetBusIndex(bus), gain);
}
