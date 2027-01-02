using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Map;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>
/// The world on the Home page, whole: a sheet at the top left of the painted window, small enough that neither the card nor the painted people lie on any land (D-1103 point 4559).
/// Every place where a fort can stand has a point; a press takes the nearest. The arrow keys go to the next one that way.
/// </summary>
internal sealed partial class HomeMap : Control
{
    /// <summary>On the page.</summary>
    internal static readonly Rect2 Sheet = new(74, 26, 1308, 1308 * MapPaths.GridHigh / MapPaths.GridWide);
    private const float Reaches = 50;
    private readonly Seq<HomeSpot> _spots;
    private readonly Action<Key<Place>> _picks;
    private readonly Marks _marks;
    private SettlingView? _home;

    public HomeMap(KitTools kit, Seq<CountryOnMap> countries, Seq<HomeSpot> spots, Action<Key<Place>> picks)
    {
        (_spots, _picks) = (spots, picks);
        (Position, Size, ClipContents, FocusMode, MouseDefaultCursorShape) = (Sheet.Position, Sheet.Size, true, FocusModeEnum.All, CursorShape.PointingHand);
        AddChild(new CountryMap(kit, countries, Sheet.Size.X));
        AddChild(_marks = new([.. spots.Select(At)]));
        MouseExited += () => _marks.Under = null;
    }

    private static float Scaling => Sheet.Size.X / MapPaths.GridWide;

    public void Show(SettlingView home)
    {
        if (_home?.Place == home.Place) return;
        _home = home;
        Vector2 at = new Vector2(home.Point.X, home.Point.Y) * Scaling;
        _marks.Show(at, [.. MapPaths.Of(home.Outline).Select(piece => piece.Select(point => point * Scaling).ToArray())]);
    }

    public override void _GuiInput(InputEvent happened)
    {
        switch (happened)
        {
            case InputEventMouseButton { ButtonIndex: MouseButton.Left, Pressed: true } press:
                if (Near(press.Position) is { } near) _picks(_spots[near].Place);
                break;
            case InputEventMouseMotion motion:
                _marks.Under = Near(motion.Position);
                break;
            default:
                if (Way(happened) is not { } way) return;
                if (Next(way) is { } next) _picks(next);
                AcceptEvent();
                break;
        }
    }

    private static Vector2 At(HomeSpot spot) => new Vector2(spot.Point.X, spot.Point.Y) * Scaling;

    private int? Near(Vector2 pointer)
    {
        int nearest = Enumerable.Range(0, _spots.Count).MinBy(spot => At(_spots[spot]).DistanceSquaredTo(pointer));
        return At(_spots[nearest]).DistanceTo(pointer) <= Reaches ? nearest : null;
    }

    private static Vector2? Way(InputEvent key) => key.IsActionPressed("ui_left", true) ? Vector2.Left : key.IsActionPressed("ui_right", true) ? Vector2.Right
        : key.IsActionPressed("ui_up", true) ? Vector2.Up : key.IsActionPressed("ui_down", true) ? Vector2.Down : null;

    /// <summary>The nearest in this quarter.</summary>
    private Key<Place>? Next(Vector2 way)
    {
        Vector2 now = new Vector2(_home!.Point.X, _home.Point.Y) * Scaling;
        HomeSpot? next = _spots.Where(spot => spot.Place != _home.Place && (At(spot) - now).Normalized().Dot(way) > .707f).MinBy(spot => At(spot).DistanceSquaredTo(now));
        return next?.Place;
    }

    /// <summary>The land of the one that is picked, all points, and the fort.</summary>
    private sealed partial class Marks : Control
    {
        private readonly Vector2[] _spots;
        private Vector2 _home;
        private IReadOnlyList<Vector2[]> _land = [];

        public Marks(Vector2[] spots) => (_spots, MouseFilter) = (spots, MouseFilterEnum.Ignore);

        public int? Under { get; set { if (field != value) { field = value; QueueRedraw(); } } }

        public void Show(Vector2 home, IReadOnlyList<Vector2[]> land)
        {
            (_home, _land) = (home, land);
            QueueRedraw();
        }

        public override void _Draw()
        {
            foreach (Vector2[] piece in _land)
            {
                DrawColoredPolygon(piece, Colours.Picked with { A = .28f });
                DrawPolyline([.. piece, piece[0]], Colours.Picked, 4, antialiased: true);
            }
            foreach ((int at, Vector2 spot) in _spots.Index()) MapMarks.Spot(this, spot, at == Under);
            MapMarks.Home(this, _home);
        }
    }
}
