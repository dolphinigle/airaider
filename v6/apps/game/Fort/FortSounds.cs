using Godot;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>Plays what is heard in the fort: the land all the time, the rooms and the people in them when the camera is near (see <see cref="Hearing"/>).</summary>
internal sealed partial class FortSounds : Node
{
    private const double Every = .25;
    private const float Soonest = 7, Latest = 22, Steps = .04f;

    /// <summary>One thing that can be heard.</summary>
    /// <param name="From">Whose it is: two fires are two sounds.</param>
    private readonly record struct Source(string From, string Sound, bool IsOutside);

    private readonly SoundPlayer _player;
    private readonly FortStage _stage;
    private readonly Dictionary<string, RoomSounds> _rooms;
    private readonly Dictionary<string, LandSounds> _lands;
    private readonly Dictionary<Source, Loop> _running = [];
    private readonly Dictionary<Source, double> _next = [];
    private readonly HashSet<FortPerson> _heard = [];
    private double _time, _listens;

    public FortSounds(SoundPlayer player, IMediaSource files, FortStage stage)
    {
        (_player, _stage) = (player, stage);
        _rooms = SoundTables.Rooms(files).ToDictionary(room => room.Key);
        _lands = SoundTables.Lands(files).ToDictionary(land => land.Key);
        stage.Posed += Blow;
    }

    public override void _Process(double delta)
    {
        _time += delta;
        if (_time < _listens) return;
        _listens = _time + Every;
        Listen();
    }

    /// <summary>The player is somewhere else, on a quest.</summary>
    public bool IsQuiet
    {
        set
        {
            SetProcess(!value);
            if (value) End();
        }
    }

    public override void _ExitTree()
    {
        _stage.Posed -= Blow;
        End();
    }

    private void End()
    {
        foreach (Loop loop in _running.Values.Where(IsInstanceValid)) loop.End();
        _running.Clear();
        _heard.Clear();
        _player.UnderARoof = false;
    }

    private void Listen()
    {
        if (_stage is not { Layout: { } layout, View: { } view }) return;
        Dictionary<Source, float> wanted = [];
        if (_lands.TryGetValue($"{view.Land}/{view.Season}", out LandSounds? land))
            foreach (string sound in land.Air.Concat(land.Life).Concat(land.Far)) wanted[new("land", sound, IsOutside: true)] = 1;
        _player.UnderARoof = Hearing.IsUnderARoof(_stage.Seen, layout.Outline);
        _heard.Clear();
        float near = Hearing.Nearness(_stage.Scaling);
        if (near > 0)
        {
            People(layout, near, wanted);
            Things(layout, near, wanted);
        }
        Play(wanted);
    }

    private void People(FortLayout layout, float near, Dictionary<Source, float> wanted)
    {
        var nearest = layout.People.Where(person => Hearing.IsHeard(person.Who.Doing) && !_stage.IsAway(person)).Select(person => (Person: person, Strength: Hearing.Strength(_stage.Seen, person.Feet)))
            .Where(one => one.Strength > 0).OrderByDescending(one => one.Strength).Take(Hearing.MostPeople);
        foreach ((FortPerson person, float strength) in nearest)
        {
            _heard.Add(person);
            string from = person.Who.Unit.ToString();
            HeardView heard = person.Who.Heard;
            if (person.Who.Doing == Doing.Relaxes)
            {
                if (heard.Leisure is { } leisure) wanted[new(from, leisure, IsOutside: false)] = near * strength * Hearing.Beside;
                continue;
            }
            if (heard.Work is { } work && Hearing.RunsOn(_player.About(work)?.Plays)) wanted[new(from, work, IsOutside: false)] = near * strength * Hearing.Of(heard.Loud);
            if (heard.Beside is { } beside) wanted[new(from, beside, IsOutside: false)] = near * strength * Hearing.Beside;
        }
    }

    private void Things(FortLayout layout, float near, Dictionary<Source, float> wanted)
    {
        var nearest = layout.Rooms.Select(room => (Room: room, Strength: Hearing.Strength(_stage.Seen, room.Frame.GetCenter()))).Where(one => one.Strength > 0).OrderByDescending(one => one.Strength)
            .SelectMany(one => (_rooms.TryGetValue(one.Room.Picture.Name, out RoomSounds? own) ? own.Heard : []).Concat(one.Room.Room.Heard).Select(sound => (Of: new Source(one.Room.Room.Where.ToString(), sound, IsOutside: false), one.Strength)))
            .DistinctBy(one => one.Of.Sound).Take(Hearing.MostThings);
        foreach ((Source of, float strength) in nearest) wanted[of] = near * strength;
    }

    private void Play(Dictionary<Source, float> wanted)
    {
        foreach ((Source gone, Loop loop) in _running.Where(one => !wanted.ContainsKey(one.Key)).ToList())
        {
            loop.End();
            _running.Remove(gone);
        }
        foreach (Source gone in _next.Keys.Where(one => !wanted.ContainsKey(one)).ToList()) _next.Remove(gone);
        foreach ((Source source, float strength) in wanted)
        {
            if (_player.About(source.Sound) is not { } about) continue;
            if (about.Plays == "now and then") NowAndThen(source, strength);
            else if (!_running.TryGetValue(source, out Loop? loop)) _running[source] = _player.Run(source.Sound, strength, source.IsOutside)!;
            else if (Math.Abs(loop.Strength - strength) > Steps) loop.Strength = strength;
        }
    }

    private void NowAndThen(Source source, float strength)
    {
        if (!_next.TryGetValue(source, out double at)) _next[source] = _time + Random.Shared.NextSingle() * Latest;
        else if (_time >= at)
        {
            _player.Play(source.Sound, strength, sky: source.IsOutside);
            _next[source] = _time + Soonest + Random.Shared.NextSingle() * (Latest - Soonest);
        }
    }

    private void Blow(FortPerson person, string pose)
    {
        if (person.Who is not { Doing: Doing.Works, Heard: { Work: { } work } heard } || !_heard.Contains(person) || !Hearing.ComesWith(_player.About(work)?.Plays, pose)) return;
        _player.Play(work, Hearing.Nearness(_stage.Scaling) * Hearing.Strength(_stage.Seen, person.Feet) * Hearing.Of(heard.Loud));
    }
}
