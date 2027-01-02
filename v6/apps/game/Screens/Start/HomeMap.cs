using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Map;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>
/// The world through the painted window of the Home page. It is as high as the window and wider than what the card leaves free, so it can be dragged aside. Every place where a fort can stand
/// has a point; a press takes the nearest. The arrow keys go to the next one that way.
/// </summary>
internal sealed partial class HomeMap : Control
{
    /// <summary>The window, and how much of it the card leaves free.</summary>
    private const float Left = 44, Top = 12, High = 1056, Clear = 1366;
    private const float Reaches = 70, IsDrag = 7;
    private const double Slides = .3;
    private readonly Seq<HomeSpot> _spots;
    private readonly Action<Key<Place>> _picks;
    private readonly CountryMap _map;
    private readonly Marks _marks;
    private SettlingView? _home;
    private Vector2? _pressedAt;
    private bool _isDragged;

    public HomeMap(KitTools kit, Seq<CountryOnMap> countries, Seq<HomeSpot> spots, Action<Key<Place>> picks)
    {
        (_spots, _picks) = (spots, picks);
        float wide = High * MapPaths.GridWide / MapPaths.GridHigh;
        (Position, Size, ClipContents, FocusMode, MouseDefaultCursorShape) = (new(Left, Top), new(wide, High), true, FocusModeEnum.All, CursorShape.PointingHand);
        AddChild(_map = new(kit, countries, wide));
        _map.AddChild(_marks = new([.. spots.Select(At)]));
        MouseExited += () => _marks.Under = null;
    }

    private static float Scaling => High / MapPaths.GridHigh;

    public void Show(SettlingView home)
    {
        bool isFirst = _home is null;
        if (_home?.Place == home.Place) return;
        _home = home;
        Vector2 at = new Vector2(home.Point.X, home.Point.Y) * Scaling;
        _marks.Show(at, [.. MapPaths.Of(home.Outline).Select(piece => piece.Select(point => point * Scaling).ToArray())]);
        // Seen whole with something round it: what was pressed near the edge is moved in.
        float inside = at.X + _map.Position.X;
        if (inside is > 160 and < Clear - 160) return;
        float to = Within(Clear / 2 - at.X);
        if (isFirst) _map.Position = new(to, 0);
        else CreateTween().TweenProperty(_map, "position:x", to, Slides).SetTrans(Tween.TransitionType.Sine);
    }

    public override void _GuiInput(InputEvent happened)
    {
        switch (happened)
        {
            case InputEventMouseButton { ButtonIndex: MouseButton.Left, Pressed: true } press:
                (_pressedAt, _isDragged) = (press.Position, false);
                break;
            case InputEventMouseButton { ButtonIndex: MouseButton.Left } release:
                if (!_isDragged && Near(release.Position) is { } near) _picks(_spots[near].Place);
                _pressedAt = null;
                break;
            case InputEventMouseMotion motion when _pressedAt is { } from:
                _isDragged |= motion.Position.DistanceTo(from) > IsDrag;
                if (_isDragged) _map.Position = new(Within(_map.Position.X + motion.Relative.X), 0);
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
    private float Within(float x) => Math.Clamp(x, Clear - Size.X, 0);

    private int? Near(Vector2 pointer)
    {
        Vector2 on = pointer - _map.Position;
        int nearest = Enumerable.Range(0, _spots.Count).MinBy(spot => At(_spots[spot]).DistanceSquaredTo(on));
        return At(_spots[nearest]).DistanceTo(on) <= Reaches ? nearest : null;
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
