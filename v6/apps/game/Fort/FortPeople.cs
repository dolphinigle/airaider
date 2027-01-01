using Godot;
using Misfits.Core;
using Misfits.Game.People;
using Misfits.Game.Pictures;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>
/// Everybody in the fort, alive: in the rooms, and on their way before the walls. Only whom the camera sees costs anything, and of them only a change of
/// pose; the breath is the graphics card's.
/// </summary>
internal sealed partial class FortPeople : Node2D, ISeen
{
    private const int AtATime = 12;
    private readonly PictureLoader _pictures;
    private readonly Figures _figures;
    private readonly FortLayout _layout;
    private readonly List<Dweller> _all = [];
    private readonly Layer _here = new(), _away = new();
    private Walks? _walks;
    private (Rect2 View, float Scale)? _looks;
    private double _time;

    public FortPeople(PictureLoader pictures, Figures figures, FortLayout layout)
    {
        (_pictures, _figures, _layout) = (pictures, figures, layout);
        AddChild(_here);
    }

    /// <summary>The next few of them are made: all of a large company are too much for one picture.</summary>
    public void Come()
    {
        foreach (FortPerson person in _layout.People.Skip(_all.Count).Take(AtATime))
        {
            Dweller dweller = new(_pictures, _figures, person);
            dweller.Changed += pose => Posed?.Invoke(person, pose);
            _all.Add(dweller);
            _here.Take(dweller);
            if (_looks is var (view, scale)) dweller.Look(view, scale);
        }
    }

    /// <summary>How often <see cref="Come"/> has to be asked until all are there.</summary>
    public static int TimesFor(FortLayout layout) => (layout.People.Count + AtATime - 1) / AtATime;

    /// <summary>Whoever is on their way: a layer of its own, between the walls and the railings.</summary>
    public CanvasItem OnTheWay => _away;

    /// <summary>Somebody at their place shows another pose: the moment of a blow.</summary>
    public event Action<FortPerson, string>? Posed;

    public void Live(Walks walks)
    {
        _walks = walks;
        walks.Settle(_layout);
        _Process(0);
    }

    public void Look(Rect2 view, float scale)
    {
        _looks = (view, scale);
        foreach (Dweller dweller in _all) dweller.Look(view, scale);
    }

    /// <summary>Who is seen at this point of the fort; of several, the one in front.</summary>
    public FortPerson? At(Vector2 at) => _all.LastOrDefault(dweller => dweller.IsAt(at))?.Person;

    /// <summary>Where they stand now, and how long a centimetre is there.</summary>
    public (Vector2 Feet, float Centimetre)? PlaceOf(Id<Unit> unit) => _all.Find(dweller => dweller.Person.Who.Unit == unit) is { } one ? (one.Position, one.Centimetre) : null;

    public override void _Process(double delta)
    {
        if (_walks is null) return;
        _time += delta;
        _walks.Pass((float)delta);
        foreach (Dweller dweller in _all)
        {
            Id<Unit> unit = dweller.Person.Who.Unit;
            dweller.IsHeld = _walks.InHand == unit;
            Walks.Whereabouts? away = _walks.Of(dweller.Person);
            bool isOnTheWay = away is { IsVisiting: false };
            if (isOnTheWay != dweller.IsOnTheWay)
            {
                (isOnTheWay ? _away : _here).Take(dweller);
                dweller.IsOnTheWay = isOnTheWay;
            }
            if (away is not { } where)
            {
                dweller.Stand(dweller.Person.Feet, dweller.Person.Centimetre, dweller.Person.IsMirrored);
                dweller.Do(_walks.IsCheering(unit) ? "celebrate" : Rhythm.PoseOf(dweller.Person.Who, _time));
            }
            else
            {
                dweller.Stand(where.Feet, where.Centimetre, where.GoesLeft);
                if (where.IsVisiting) dweller.Do("idle");
                else dweller.Walk(Rhythm.Steps(where.Far));
            }
            dweller.Pass((float)delta);
        }
    }

    /// <summary>All shadows lie under all people.</summary>
    private sealed partial class Layer : Node2D
    {
        private readonly Node2D _shadows = new(), _bodies = new();

        public Layer()
        {
            AddChild(_shadows);
            AddChild(_bodies);
        }

        public void Take(Dweller dweller)
        {
            dweller.GetParent()?.RemoveChild(dweller);
            dweller.Shadow.GetParent()?.RemoveChild(dweller.Shadow);
            _bodies.AddChild(dweller);
            _shadows.AddChild(dweller.Shadow);
        }
    }
}

/// <summary>Which pose somebody shows at a moment. Everybody has their own pace, so no two work in step.</summary>
internal static class Rhythm
{
    private const float LegLong = Walks.Speed * .44f;
    private static readonly (string Pose, float Seconds)[] Fighting = [("idle", 1.5f), ("windup", .9f), ("attack", .45f)],
        Drilled = [("surprised", 2.2f), ("rest", 3.4f), ("work", 1.6f), ("angry", 2.4f), ("idle", 2.8f)];

    public static string PoseOf(ResidentView who, double time) => who.Doing switch
    {
        Doing.Works => "work",
        Doing.Fights => At(Fighting, who.Unit.Number, time),
        Doing.IsDrilled => At(Drilled, who.Unit.Number, time),
        Doing.Rests => "rest",
        Doing.Relaxes => "leisure",
        _ => "idle",
    };

    /// <param name="far">How far they have walked.</param>
    public static float Steps(float far) => far / LegLong;

    private static string At((string Pose, float Seconds)[] all, long number, double time)
    {
        float own = Breathing.ShareOf(number), whole = all.Sum(one => one.Seconds);
        double at = (time * (.85 + .3 * own) + own * whole) % whole;
        foreach ((string pose, float seconds) in all)
        {
            if (at < seconds) return pose;
            at -= seconds;
        }
        return all[0].Pose;
    }
}
