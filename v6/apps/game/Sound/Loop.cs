using Godot;

namespace Misfits.Game.Sound;

/// <summary>A sound that runs on: a fire, the rain. It comes and goes softly.</summary>
public sealed partial class Loop : AudioStreamPlayer
{
    private const double Fade = 0.8;
    private Tween? _fade;
    private float _strength;

    internal Loop(Take take, string bus, float strength)
    {
        (Take, Bus, _strength) = (take, bus, strength);
        PitchScale = take.Pitch;
        VolumeLinear = 0;
    }

    internal Take Take { get; }

    internal bool IsEnding { get; private set; }

    /// <summary>How strongly it is heard, 0 to 1: how near it is.</summary>
    public float Strength
    {
        get => _strength;
        set
        {
            _strength = value;
            if (Playing)
                FadeTo(value * Take.Volume);
        }
    }

    /// <summary>Fades out and is gone.</summary>
    public void End()
    {
        if (IsEnding)
            return;
        IsEnding = true;
        if (Playing)
            FadeTo(0).TweenCallback(Callable.From(QueueFree));
        else
            QueueFree();
    }

    internal void Begin(AudioStreamOggVorbis stream)
    {
        stream.Loop = true;
        Stream = stream;
        // Anywhere in the recording, so that two fires don't crackle as one.
        Play((float)(stream.GetLength() * Random.Shared.NextDouble()));
        FadeTo(_strength * Take.Volume);
    }

    private Tween FadeTo(float volume)
    {
        _fade?.Kill();
        _fade = CreateTween();
        _fade.TweenProperty(this, PropertyName.VolumeLinear.ToString(), volume, Fade);
        return _fade;
    }
}
