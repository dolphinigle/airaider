using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>A way through the fort: along the walkways, up and down the stairs.</summary>
public sealed class Way
{
    private readonly List<Vector2> _points;

    private Way(List<Vector2> points) => (_points, Length) = (points, points.Zip(points.Skip(1)).Sum(leg => leg.First.DistanceTo(leg.Second)));

    public float Length { get; }

    /// <returns>Null: one can't walk from there to there, because a stair or a piece of walkway is missing.</returns>
    public static Way? Between(Outline outline, IReadOnlyList<Flight> stairs, (Spot Room, Vector2 Feet) from, (Spot Room, Vector2 Feet) to)
    {
        List<Vector2> points = [from.Feet, new(from.Feet.X, FortLayout.WayOf(from.Room.Floor))];
        for (int storey = from.Room.Floor; storey != to.Room.Floor;)
        {
            bool goesUp = to.Room.Floor > storey;
            int lower = goesUp ? storey : storey - 1;
            if (!stairs.Any(stair => stair.Storey == lower)) return null;
            Flight flight = stairs.First(stair => stair.Storey == lower);
            if (!Add(goesUp ? flight.Bottom : flight.Top, storey)) return null;
            points.Add(goesUp ? flight.Top : flight.Bottom);
            storey += goesUp ? 1 : -1;
        }
        if (!Add(new(to.Feet.X, FortLayout.WayOf(to.Room.Floor)), to.Room.Floor)) return null;
        points.Add(to.Feet);
        return new(points);

        bool Add(Vector2 point, int storey)
        {
            int one = ColumnAt(points[^1]), other = ColumnAt(point);
            points.Add(point);
            return Enumerable.Range(Math.Min(one, other), Math.Abs(one - other) + 1).All(column => outline.HasFloor(column, storey));
        }

        static int ColumnAt(Vector2 at) => (int)MathF.Floor(at.X / FortLayout.Column);
    }

    /// <summary>Where one is after so far, and whether one walks to the left.</summary>
    public (Vector2 At, bool GoesLeft) After(float far)
    {
        bool goesLeft = false;
        for (int at = 1; at < _points.Count; at++)
        {
            Vector2 leg = _points[at] - _points[at - 1];
            // Stepping forward onto the walkway turns nobody round.
            if (Math.Abs(leg.X) > 1) goesLeft = leg.X < 0;
            else if (at == 1 && _points.Count > 2) goesLeft = _points[2].X < _points[1].X;
            float length = leg.Length();
            if (far <= length) return (length > 0 ? _points[at - 1] + leg * (far / length) : _points[at], goesLeft);
            far -= length;
        }
        return (_points[^1], goesLeft);
    }
}

/// <summary>
/// Who isn't at their place just now. Every so often somebody leaves their work for a moment, looks in where it is pleasant and comes back; and whoever gets
/// another place walks there. It goes on when the fort is drawn anew. Looks only: the rules know nothing of it.
/// </summary>
internal sealed class Walks(Random dice)
{
    /// <summary>In units of the fort a second, so that a step of 0.44 seconds is as long as a leg (unit-art.md, "Walk").</summary>
    public const float Speed = 400;
    private const float Soonest = 20, Latest = 40, ShortestStay = 5, LongestStay = 9, CheerLong = 1.5f;
    /// <summary>When more than so many get another place at once, a week is over or a room has moved: then nobody walks there.</summary>
    private const int MostAtOnce = 4;

    /// <param name="IsForGood">They have moved there and stay.</param>
    private sealed record Walk(Way There, FortPerson Host, float Stay, bool IsForGood)
    {
        public float Gone { get; set; }
        public float Whole => IsForGood ? There.Length / Speed : 2 * There.Length / Speed + Stay;
    }

    private readonly Dictionary<Id<Unit>, Walk> _walks = [];
    private Dictionary<Id<Unit>, FortPerson> _homes = [];
    private FortLayout? _fort;
    private float _next = Soonest / 4;
    private (Id<Unit> Unit, float Seconds) _cheers;

    /// <summary>Where somebody is who isn't at their place.</summary>
    /// <param name="IsVisiting">They stand in a room, not on the way.</param>
    public readonly record struct Whereabouts(Vector2 Feet, float Centimetre, bool GoesLeft, bool IsVisiting, float Far);

    /// <summary>The player holds them: they are nowhere in the fort.</summary>
    public Id<Unit>? InHand { get; set; }

    /// <summary>The player puts them down at their next place, so they don't walk there.</summary>
    public Id<Unit>? PutDown { private get; set; }

    /// <summary>They are glad for a moment.</summary>
    public void Cheer(Id<Unit> unit) => _cheers = (unit, CheerLong);

    public bool IsCheering(Id<Unit> unit) => _cheers.Seconds > 0 && _cheers.Unit == unit;

    /// <summary>The fort is another one, or the same with something changed.</summary>
    public void Settle(FortLayout fort)
    {
        Dictionary<Id<Unit>, FortPerson> before = _homes;
        (_fort, _homes) = (fort, fort.People.ToDictionary(person => person.Who.Unit));
        foreach (Id<Unit> gone in _walks.Keys.Where(unit => !_homes.TryGetValue(unit, out FortPerson? home) || before.GetValueOrDefault(unit) != home).ToList()) _walks.Remove(gone);
        List<FortPerson> moved = [.. _homes.Values.Where(home => home.Who.Behind is null && before.TryGetValue(home.Who.Unit, out FortPerson? old) && old.Room != home.Room)];
        if (PutDown is { } put && moved.RemoveAll(home => home.Who.Unit == put) > 0) PutDown = null;
        if (moved.Count > MostAtOnce) return;
        foreach (FortPerson home in moved)
            if (WayTo(before[home.Who.Unit], home) is { } way) _walks[home.Who.Unit] = new(way, home, 0, IsForGood: true);
    }

    public void Pass(float seconds)
    {
        foreach ((Id<Unit> unit, Walk walk) in _walks.ToList())
        {
            walk.Gone += seconds;
            if (walk.Gone >= walk.Whole) _walks.Remove(unit);
        }
        _cheers.Seconds -= seconds;
        _next -= seconds;
        if (_next > 0 || _fort is null) return;
        _next = Soonest + dice.NextSingle() * (Latest - Soonest);
        TakeABreak(_fort);
    }

    /// <returns>Null: they are at their place.</returns>
    public Whereabouts? Of(FortPerson person)
    {
        if (!_walks.TryGetValue(person.Who.Unit, out Walk? walk)) return null;
        float there = walk.There.Length / Speed;
        if (walk.Gone > there && walk.Gone < there + walk.Stay) return new(walk.Host.Feet, walk.Host.Centimetre, walk.Host.IsMirrored, IsVisiting: true, 0);
        bool isBack = walk.Gone >= there + walk.Stay && !walk.IsForGood;
        float far = Math.Clamp((isBack ? walk.Whole - walk.Gone : walk.Gone) * Speed, 0, walk.There.Length);
        (Vector2 at, bool goesLeft) = walk.There.After(far);
        return new(at, FortLayout.OnTheWay, goesLeft != isBack, IsVisiting: false, far);
    }

    private void TakeABreak(FortLayout fort)
    {
        FortPerson[] working = [.. _homes.Values.Where(home => home.Who is { Doing: Doing.Works, Behind: null } && !_walks.ContainsKey(home.Who.Unit))];
        if (working.Length == 0) return;
        FortPerson who = working[dice.Next(working.Length)];
        List<FortPerson> hosts = [.. fort.FreePlaces.Where(place => place.Room != who.Room && fort.ComesBy(place.Room, who.Who.Standing) && !_walks.Values.Any(walk => walk.Host.Room == place.Room))];
        while (hosts.Count > 0)
        {
            FortPerson host = hosts[dice.Next(hosts.Count)];
            if (WayTo(who, host) is { } way)
            {
                _walks[who.Who.Unit] = new(way, host, ShortestStay + dice.NextSingle() * (LongestStay - ShortestStay), IsForGood: false);
                return;
            }
            hosts.Remove(host);
        }
    }

    private Way? WayTo(FortPerson from, FortPerson to) => Way.Between(_fort!.Outline, _fort.Stairs, (from.Room, from.Feet), (to.Room, to.Feet));
}
