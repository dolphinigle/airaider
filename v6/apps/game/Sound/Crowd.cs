namespace Misfits.Game.Sound;

/// <summary>Keeps a crowded moment from becoming noise: how many sounds may play at once, and how soon the same one again.</summary>
public sealed class Crowd
{
    public const int Most = 32;
    private const double SameAgain = 0.03;

    private sealed record Playing(long Id, string Sound, float Volume);

    private readonly List<Playing> _playing = [];
    private readonly Dictionary<string, double> _lastAt = [];

    /// <summary>Whether a sound may begin now (in seconds). When all places are taken the quietest goes, be it the new one.</summary>
    public bool MayBegin(string sound, float volume, double now, Action<long> stop)
    {
        if (_lastAt.TryGetValue(sound, out var last) && now - last < SameAgain)
            return false;
        if (_playing.Count >= Most)
        {
            var quietest = _playing.MinBy(p => p.Volume)!;
            if (quietest.Volume >= volume)
                return false;
            stop(quietest.Id);
            _playing.Remove(quietest);
        }
        _lastAt[sound] = now;
        return true;
    }

    public void Began(long id, string sound, float volume) => _playing.Add(new Playing(id, sound, volume));

    public void Forget(Predicate<long> hasEnded) => _playing.RemoveAll(p => hasEnded(p.Id));
}
