using Godot;
using Misfits.Game.Screens.Options;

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
    /// How loud each is with its slider at the end, against the music, whose files all lie at -19 LUFS. With every slider as it stands at first the music comes at
    /// -27 LUFS, clearly heard (D-1103 points 4375, 4535), and each slider has 8 dB above that; the limiter catches what comes together there. All ambience lies
    /// well over 10 LU under the music: each comes at -23, and a land and a near room are about five at once (+7).
    /// </summary>
    private static readonly Dictionary<Volume, float> Full = new() { [Volume.Main] = 1, [Volume.Music] = 1, [Volume.Effects] = .61f, [Volume.Voices] = .52f, [Volume.Ambience] = .15f };

    private readonly AudioEffectLowPassFilter _roof = new() { CutoffHz = OpenAir };
    private readonly Dictionary<Volume, float> _sliders = Full.Keys.ToDictionary(of => of, _ => AppOptions.UsualVolume / 100f);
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
        var gain = _sliders[of] * _sliders[of] * Full[of] * (of == Volume.Music ? _music : 1);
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
