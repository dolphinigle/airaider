using Godot;
using Misfits.Media;

namespace Misfits.Game.Sound;

/// <summary>
/// The one player of sounds and voices. Whoever calls it says what is heard and how strongly; which recording, its pitch, and what gives
/// way in a crowd are settled here. A sound that can't begin in time is left out: better silent than late.
/// </summary>
public sealed partial class SoundPlayer : Node
{
    private const double Late = 0.25, VoiceLate = 1, RoofTakes = 0.5, TuneOut = 0.12;

    private sealed record Waiting(string Sound, Take Take, string Bus, bool Tune, double Until);

    private readonly IMediaSource _files;
    private readonly SoundBook _book;
    private readonly Streams _streams;
    private readonly Buses _buses = new();
    private readonly Crowd _crowd = new();
    private readonly List<Waiting> _waiting = [];
    private readonly List<Loop> _loops = [];
    private readonly AudioStreamPlayer _once = new() { Stream = new AudioStreamPolyphonic { Polyphony = Crowd.Most + 4 } };
    private readonly AudioStreamPlayer _voice = new() { Bus = Buses.Voices };
    private readonly AudioStreamPlayer _tune = new() { Bus = Buses.Effects };
    private (string File, double Until)? _nextVoice;
    private Tween? _roofMoves;
    private bool _underARoof;
    private float _roof, _tuneShare;

    public SoundPlayer(IMediaSource files)
    {
        _files = files;
        _streams = new Streams(files);
        _book = new SoundBook(SoundTables.Sounds(files), Random.Shared);
        foreach (var player in new[] { _once, _voice, _tune })
            AddChild(player);
    }

    public bool VoicesAreOn
    {
        set => _buses.VoicesAreOn = value;
    }

    /// <summary>Whether somebody speaks now.</summary>
    public bool IsSpeaking => _voice.Playing;

    /// <summary>No sky in sight: land and weather are heard through the roof.</summary>
    public bool UnderARoof
    {
        get => _underARoof;
        set
        {
            if (value == _underARoof)
                return;
            _underARoof = value;
            _roofMoves?.Kill();
            _roofMoves = CreateTween();
            _roofMoves.TweenMethod(Callable.From<float>(share => _buses.Roof = _roof = share), _roof, value ? 1f : 0f, RoofTakes);
        }
    }

    public override void _Ready() => _once.Play();

    public void Set(Volume slider, float value) => _buses.Set(slider, value);

    /// <summary>Opens sounds before they are wanted, so that the first blow of a fight is on time.</summary>
    public void Fetch(IEnumerable<string> sounds)
    {
        foreach (var file in sounds.SelectMany(s => _book.Find(s)?.Files ?? []))
            _streams.Get(file);
    }

    /// <summary>Opens somebody's voice before they speak.</summary>
    public void FetchVoice(string voice, IEnumerable<string> kinds)
    {
        foreach (var clip in kinds.SelectMany(kind => Clips(voice, kind)))
            _streams.Get(clip);
    }

    /// <summary>Something is heard once.</summary>
    /// <param name="sky">It comes from outside, like thunder, and is muffled under a roof.</param>
    public void Play(string sound, float volume = 1, float pitch = 1, bool sky = false)
    {
        if (Row(sound) is not { } row)
            return;
        var take = _book.Draw(row);
        take = take with { Volume = take.Volume * volume, Pitch = take.Pitch * pitch };
        _waiting.Add(new Waiting(sound, take, sky ? Buses.Sky : row.Bus == "ambience" ? Buses.Ambience : Buses.Effects, row.Tune, Now + Late));
        Begin();
    }

    /// <summary>How a sound comes back; null where the table says nothing.</summary>
    public SoundRow? About(string sound) => _book.Find(sound);

    /// <summary>Something is heard until its <see cref="Loop.End"/>.</summary>
    public Loop? Run(string sound, float volume = 1, bool sky = false)
    {
        if (Row(sound) is not { } row)
            return null;
        var loop = new Loop(_book.Draw(row), sky ? Buses.Sky : row.Bus == "ambience" ? Buses.Ambience : Buses.Effects, volume);
        _loops.Add(loop);
        AddChild(loop);
        return loop;
    }

    /// <summary>Somebody speaks. One at a time: another waits up to a second and is then left out, unless it cuts in.</summary>
    /// <param name="kind">What the line does: "hello", "worried". A voice that has none of it, or isn't recorded yet, stays silent.</param>
    public void Say(string voice, string kind, bool cutsIn = false)
    {
        var clips = Clips(voice, kind);
        if (clips.Count == 0)
            return;
        if (cutsIn)
            _voice.Stop();
        _nextVoice = (clips[_book.Another($"{voice}/{kind}", clips.Count)], Now + VoiceLate);
        Begin();
    }

    public override void _Process(double delta)
    {
        _streams.Take();
        Begin();
        foreach (var loop in _loops.Where(l => !l.Playing && !l.IsEnding))
            if (_streams.Get(loop.Take.File) is { } stream)
                loop.Begin(stream);
        _loops.RemoveAll(l => l.IsEnding);
        StepBackForTune((float)delta);
    }

    private static double Now => Time.GetTicksUsec() / 1e6;

    private SoundRow? Row(string sound)
    {
        var row = _book.Find(sound);
        if (row is null)
            GD.PushError($"There is no sound {sound}.");
        return row;
    }

    private List<string> Clips(string voice, string kind) =>
        [.. Enumerable.Range(1, 9).Select(n => $"voices/{voice}/{kind}-{n}").TakeWhile(clip => _files.Find(clip) is not null)];

    /// <summary>Begins whatever waits and is open now; drops what has become late.</summary>
    private void Begin()
    {
        for (var i = 0; i < _waiting.Count;)
        {
            var next = _waiting[i];
            var stream = _streams.Get(next.Take.File);
            if (stream is null && Now < next.Until)
            {
                i++;
                continue;
            }
            _waiting.RemoveAt(i);
            if (stream is not null)
                Start(next, stream);
        }
        BeginVoice();
    }

    private void BeginVoice()
    {
        if (_nextVoice is not var (file, until))
            return;
        if (Now >= until)
            _nextVoice = null;
        else if (!_voice.Playing && _streams.Get(file) is { } words)
        {
            _nextVoice = null;
            (_voice.Stream, _voice.PitchScale) = (words, 0.985f + 0.03f * Random.Shared.NextSingle());
            _voice.Play();
        }
    }

    private void Start(Waiting next, AudioStreamOggVorbis stream)
    {
        if (next.Tune)
        {
            StartTune(next.Take, stream);
            return;
        }
        var playback = (AudioStreamPlaybackPolyphonic)_once.GetStreamPlayback();
        _crowd.Forget(id => !playback.IsStreamPlaying(id));
        if (!_crowd.MayBegin(next.Sound, next.Take.Volume, Now, playback.StopStream))
            return;
        var id = playback.PlayStream(stream, 0, Mathf.LinearToDb(next.Take.Volume), next.Take.Pitch, AudioServer.PlaybackType.Default, next.Bus);
        if (id != AudioStreamPlaybackPolyphonic.InvalidId)
            _crowd.Began(id, next.Sound, next.Take.Volume);
    }

    private void StartTune(Take take, AudioStreamOggVorbis stream)
    {
        var begin = Callable.From(() =>
        {
            (_tune.Stream, _tune.VolumeLinear, _tune.PitchScale) = (stream, take.Volume, take.Pitch);
            _tune.Play();
        });
        if (!_tune.Playing)
        {
            begin.Call();
            return;
        }
        var change = CreateTween();
        change.TweenProperty(_tune, AudioStreamPlayer.PropertyName.VolumeLinear.ToString(), 0, TuneOut);
        change.TweenCallback(begin);
    }

    private void StepBackForTune(float delta)
    {
        var share = Mathf.MoveToward(_tuneShare, _tune.Playing ? 1 : 0, delta / 0.3f);
        if (share != _tuneShare)
            _buses.Tune = _tuneShare = share;
    }
}
