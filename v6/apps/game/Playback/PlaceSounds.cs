using Misfits.Game.Sound;
using Misfits.Quests;

namespace Misfits.Game.Playback;

/// <summary>What is heard all the while of where they are: the place and its weather. What the next room has too goes on without a break.</summary>
internal sealed class PlaceSounds(SoundPlayer player)
{
    private const float Soonest = 7, Latest = 22, Place = .5f, Weather = .7f;
    private readonly Dictionary<string, Loop> _running = [];
    private readonly Dictionary<string, double> _next = [];
    private double _time;

    /// <param name="weather">"rain". None: it is clear, or there is no sky.</param>
    public void Go(IEnumerable<string> heard, string? weather, Cover cover)
    {
        player.UnderARoof = cover == Cover.Indoors;
        Dictionary<string, float> wanted = heard.Distinct().ToDictionary(sound => sound, _ => Place);
        if (weather is not null && player.About($"wx-{weather}") is not null) wanted[$"wx-{weather}"] = Weather;
        foreach (string gone in _running.Keys.Where(sound => !wanted.ContainsKey(sound)).ToList())
        {
            _running[gone].End();
            _running.Remove(gone);
        }
        foreach (string gone in _next.Keys.Where(sound => !wanted.ContainsKey(sound)).ToList()) _next.Remove(gone);
        foreach ((string sound, float strength) in wanted)
        {
            if (player.About(sound) is not { } about || _running.ContainsKey(sound) || _next.ContainsKey(sound)) continue;
            if (about.Plays == "now and then") _next[sound] = _time + Random.Shared.NextSingle() * Latest;
            else if (player.Run(sound, strength, sky: true) is { } loop) _running[sound] = loop;
        }
    }

    public void Pass(double seconds)
    {
        _time += seconds;
        foreach ((string sound, double at) in _next.Where(one => one.Value <= _time).ToList())
        {
            player.Play(sound, Place, sky: true);
            _next[sound] = _time + Soonest + Random.Shared.NextSingle() * (Latest - Soonest);
        }
    }

    public void End()
    {
        foreach (Loop loop in _running.Values) loop.End();
        _running.Clear();
        _next.Clear();
        player.UnderARoof = false;
    }
}
