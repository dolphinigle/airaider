using Godot;
using Misfits.Media;

namespace Misfits.Game.Sound;

/// <summary>
/// The music: at the fort one piece after another with quiet between, in a quest or raid one piece from the first room to the last,
/// after a win a cue that leads home. It is told where the player is, as often as one likes, and changes only when that changes.
/// </summary>
public sealed partial class MusicPlayer : Node
{
    private const double Fade = 1.1;
    private const float LeastQuiet = 12, MostQuiet = 28;

    /// <summary>A piece that is being opened beside the game: a few megabytes would cost two frames.</summary>
    private sealed record Coming(Recording Piece, float From, bool Loop, bool AtOnce, Task<AudioStreamOggVorbis?> Stream);

    private readonly IMediaSource _files;
    private readonly MusicPlan _plan;
    private readonly Godot.Timer _quiet = new() { OneShot = true };
    private AudioStreamPlayer? _playing;
    private Coming? _coming;
    private string? _season, _where;
    private (string Season, Recording Piece, float At)? _brokenOff;

    public MusicPlayer(IMediaSource files)
    {
        _files = files;
        _plan = new MusicPlan(SoundTables.Recordings(files), Random.Shared);
        AddChild(_quiet);
        _quiet.Timeout += NextAtHome;
    }

    /// <summary>What plays now; null in the quiet between.</summary>
    public Recording? Piece { get; private set; }

    /// <summary>What plays now, for its name on the screen; null also when the player doesn't want to read it.</summary>
    public Recording? Named => IsNamed ? Piece : null;

    public bool IsNamed
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            Changed?.Invoke();
        }
    } = true;

    /// <summary><see cref="Named"/> is another.</summary>
    public event Action? Changed;

    /// <param name="beginsAnew">With a piece drawn by lot, not with the one that was broken off.</param>
    public void AtHome(string season, bool beginsAnew = false)
    {
        if (!Goes($"home/{season}"))
            return;
        _season = season;
        if (!beginsAnew && _brokenOff is var (inSeason, piece, at) && inSeason == season)
            Play(piece, at, loop: false);
        else
            NextAtHome();
        _brokenOff = null;
    }

    /// <param name="place">The number of the place's pictures, "q001".</param>
    public void OnQuest(string place)
    {
        if (Goes($"quest/{place}") && _plan.OfQuest(place) is { } piece)
            Play(piece, piece.Start / 1000f, loop: true);
    }

    public void InRaid(string raiders)
    {
        if (Goes($"raid/{raiders}") && _plan.OfRaid(raiders) is { } piece)
            Play(piece, piece.Start / 1000f, loop: true);
    }

    /// <summary>The last foe falls. The cue plays once and gives way to the fort's music, or sooner when the player is home.</summary>
    public void Victory(string land, string season)
    {
        if (!Goes($"victory/{land}"))
            return;
        _season = season;
        if (_plan.OfVictory(land) is { } cue)
            Play(cue, cue.Start / 1000f, loop: false, atOnce: true);
    }

    public void Silence() => Goes(null);

    /// <summary>Leaves where we were; false when we are there already.</summary>
    private bool Goes(string? where)
    {
        if (where == _where)
            return false;
        if (_where?.StartsWith("home/", StringComparison.Ordinal) == true && Piece is { } piece && _playing is { } playing)
            _brokenOff = (_season!, piece, playing.GetPlaybackPosition());
        _where = where;
        _quiet.Stop();
        Leave();
        return true;
    }

    private void NextAtHome()
    {
        if (_plan.NextAtHome(_season!) is { } piece)
            Play(piece, piece.Start / 1000f, loop: false);
    }

    private void Play(Recording piece, float from, bool loop, bool atOnce = false)
    {
        Leave();
        _coming = new Coming(piece, from, loop, atOnce, Beside.Make(() => _files.Find($"music/{piece.Key}")?.Read() is { } bytes ? AudioStreamOggVorbis.LoadFromBuffer(bytes) : null));
    }

    public override void _Process(double delta)
    {
        if (_coming is not { Stream.IsCompleted: true } next)
            return;
        _coming = null;
        if (next.Stream.IsFaulted || next.Stream.Result is not { } stream)
        {
            GD.PushError($"The music {next.Piece.Key} is missing or broken.");
            return;
        }
        stream.Loop = next.Loop;
        var player = new AudioStreamPlayer { Stream = stream, Bus = Buses.Music, VolumeLinear = next.AtOnce ? 1 : 0 };
        player.Finished += Ended;
        AddChild(player);
        player.Play(next.From);
        FadeTo(player, 1);
        _playing = player;
        Tell(next.Piece);
    }

    private void Ended()
    {
        var afterACue = _where?.StartsWith("victory/", StringComparison.Ordinal) == true;
        _playing?.QueueFree();
        _playing = null;
        Tell(null);
        if (afterACue)
            AtHome(_season!);
        else
            _quiet.Start(Random.Shared.NextSingle() * (MostQuiet - LeastQuiet) + LeastQuiet);
    }

    private void Leave()
    {
        _coming = null;
        if (_playing is not { } old)
            return;
        _playing = null;
        old.Finished -= Ended;
        FadeTo(old, 0).TweenCallback(Callable.From(old.QueueFree));
        Tell(null);
    }

    private static Tween FadeTo(AudioStreamPlayer player, float volume)
    {
        var fade = player.CreateTween();
        fade.TweenProperty(player, AudioStreamPlayer.PropertyName.VolumeLinear.ToString(), volume, Fade);
        return fade;
    }

    private void Tell(Recording? piece)
    {
        Piece = piece;
        Changed?.Invoke();
    }
}
