using Godot;
using Misfits.Core;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Kit.Layers;

/// <summary>One thing that stays bright.</summary>
/// <param name="Where">On the whole screen. It is asked every frame, for it may move. None: it isn't there now.</param>
/// <param name="Says">None: it is only bright.</param>
internal sealed record PointedAt(Func<Rect2?> Where, Line? Says);

/// <summary>
/// The screen darkens but for squares round the things that are spoken of, each with an arrow and a label (D-1103 points 4543, 4547, 4571, 4572, 4574). What is in
/// a square can be pressed as ever; that press, one anywhere else, and Escape end it. The middle button and the wheel move what lies under it, as ever. <see cref="OpenThings.Point"/> puts it over what is open.
/// </summary>
internal sealed partial class Spotlight : Control
{
    private const float Room = 8, Line = 4, Arrow = 6, Rim = 12, Head = 22, Widest = 460, Bend = .12f, HintUp = 64;
    private const int Smooth = 16;
    /// <summary>So long it waits for something to be there.</summary>
    private const double Patience = 1;
    private readonly KitTools _kit;
    private readonly IReadOnlyList<PointedAt> _all;
    private readonly Sheet?[] _labels;
    private readonly Sheet? _hint;
    private Rect2?[] _squares;
    private LabelPlace?[] _places;
    private Vector2 _screen;
    private double _empty;
    private bool _isForWhatIsUnder;

    /// <param name="saysHowToClose">For what is only to be read: a line at the foot says that a click closes it.</param>
    public Spotlight(KitTools kit, IReadOnlyList<PointedAt> all, bool saysHowToClose = false)
    {
        (_kit, _all, _squares, _places) = (kit, all, new Rect2?[all.Count], new LabelPlace?[all.Count]);
        SetAnchorsPreset(LayoutPreset.FullRect);
        _labels = [.. all.Select(one => one.Says is { } says ? Label(says, Weight.Bold) : null)];
        if (saysHowToClose) _hint = Label(Core.Line.Of("kit/click-to-close"), Weight.Plain);
    }

    /// <summary>Places in the dark that can be pressed all the same: they are as good as what is bright.</summary>
    public Func<Vector2, bool>? AlsoTakes { private get; init; }

    public bool HasEnded { get; private set; }

    /// <summary>It is over. Whether by a press on what it showed.</summary>
    public event Action<bool>? Ended;

    /// <summary>For the trial: what is bright now, and the labels that are seen.</summary>
    internal IReadOnlyList<Rect2> Bright => [.. _squares.OfType<Rect2>()];
    internal IReadOnlyList<Rect2> Labels => [.. _labels.OfType<Sheet>().Where(label => label.Visible).Select(label => label.GetGlobalRect())];

    public void End(bool wasPressed = false)
    {
        if (HasEnded) return;
        HasEnded = true;
        QueueFree();
        Visible = false;
        Ended?.Invoke(wasPressed);
    }

    public override void _Ready() => Follow(isNew: true);

    public override void _Process(double delta)
    {
        Follow(isNew: false);
        _empty = _squares.Any(square => square is not null) ? 0 : _empty + delta;
        if (_empty > Patience) End();
    }

    /// <summary>What is bright is no part of it: the pointer reaches what lies there.</summary>
    public override bool _HasPoint(Vector2 point) => !HasEnded && !_isForWhatIsUnder && !IsLetThrough(point);

    private bool IsLetThrough(Vector2 point) => _squares.Any(square => square?.HasPoint(point) == true) || AlsoTakes?.Invoke(point) == true;

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is not InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.Left or MouseButton.Right }) return;
        AcceptEvent();
        _kit.Sound("close");
        End();
    }

    public override void _Input(InputEvent happened)
    {
        if (HasEnded) return;
        // This is heard before it is looked for what lies under the pointer.
        if (happened is InputEventMouseButton { ButtonIndex: MouseButton.Middle or MouseButton.WheelUp or MouseButton.WheelDown } moves) _isForWhatIsUnder = moves.Pressed;
        if (happened.IsActionPressed("ui_cancel") || happened.IsActionPressed("ui_accept"))
        {
            GetViewport().SetInputAsHandled();
            _kit.Sound("close");
            End();
        }
        // Only once whatever was pressed has done what it does.
        else if (happened is InputEventMouseButton { Pressed: false, ButtonIndex: MouseButton.Left } up && IsLetThrough(up.Position)) Callable.From(() => End(wasPressed: true)).CallDeferred();
    }

    public override void _Draw()
    {
        foreach (Rect2 dark in Around()) DrawRect(dark, Colours.Shade);
        foreach (Rect2 square in _squares.OfType<Rect2>()) DrawRect(square.Grow(Line / 2), Colours.Picked, filled: false, Line);
        foreach (LabelPlace place in _places.OfType<LabelPlace>()) DrawArrow(place.From, place.To);
    }

    /// <summary>The squares where the things are now. The labels go along with them, and are placed anew only if another square comes or goes, or they would leave the screen.</summary>
    private void Follow(bool isNew)
    {
        Rect2?[] now = [.. _all.Select(one => one.Where() is { } where ? Whole(where) : (Rect2?)null)];
        if (!isNew && Size == _screen && now.SequenceEqual(_squares)) return;
        bool isOther = isNew || Size != _screen || now.Zip(_squares).Any(pair => pair.First is null != pair.Second is null || pair.First?.Size != pair.Second?.Size);
        Rect2?[] before = _squares;
        (_squares, _screen) = (now, Size);
        if (!isOther)
        {
            _places = [.. _places.Select((place, at) => place is null ? null : Moved(place, now[at]!.Value.Position - before[at]!.Value.Position))];
            isOther = _places.Any(place => place is not null && !new Rect2(Vector2.Zero, Size).Encloses(place.Label));
        }
        if (isOther) PlaceLabels();
        for (int at = 0; at < _labels.Length; at++)
        {
            if (_labels[at] is not { } label) continue;
            label.Visible = _places[at] is not null;
            if (_places[at] is { } place) label.Position = place.Label.Position;
        }
        QueueRedraw();
    }

    private void PlaceLabels()
    {
        int[] there = [.. Enumerable.Range(0, _squares.Length).Where(at => _squares[at] is not null)];
        List<Rect2> taken = [];
        if (_hint is not null)
        {
            _hint.Position = new((Size.X - _hint.Size.X) / 2, Size.Y - HintUp - _hint.Size.Y / 2);
            taken.Add(new(_hint.Position, _hint.Size));
        }
        LabelPlace?[] placed = LabelPlaces.Of(Size, [.. there.Select(at => _squares[at]!.Value)], [.. there.Select(at => _labels[at]?.Size)], taken);
        _places = new LabelPlace?[_squares.Length];
        foreach ((int which, int at) in there.Index()) _places[at] = placed[which];
    }

    private static LabelPlace Moved(LabelPlace place, Vector2 by) => new(new(place.Label.Position + by, place.Label.Size), place.From + by, place.To + by);

    /// <summary>On whole points, so that no light falls between two dark parts.</summary>
    private Rect2 Whole(Rect2 where)
    {
        Rect2 roomy = where.Grow(Room).Intersection(new(Vector2.Zero, Size));
        return new(roomy.Position.Round(), (roomy.End.Round() - roomy.Position.Round()).Max(Vector2.Zero));
    }

    /// <summary>The screen without the squares.</summary>
    private List<Rect2> Around()
    {
        List<Rect2> parts = [new(Vector2.Zero, Size)];
        foreach (Rect2 square in _squares.OfType<Rect2>()) parts = [.. parts.SelectMany(part => Without(part, square))];
        return parts;
    }

    private static IEnumerable<Rect2> Without(Rect2 part, Rect2 square)
    {
        Rect2 cut = part.Intersection(square);
        if (!cut.HasArea())
        {
            yield return part;
            yield break;
        }
        if (cut.Position.Y > part.Position.Y) yield return new(part.Position, new(part.Size.X, cut.Position.Y - part.Position.Y));
        if (cut.End.Y < part.End.Y) yield return new(new(part.Position.X, cut.End.Y), new(part.Size.X, part.End.Y - cut.End.Y));
        if (cut.Position.X > part.Position.X) yield return new(new(part.Position.X, cut.Position.Y), new(cut.Position.X - part.Position.X, cut.Size.Y));
        if (cut.End.X < part.End.X) yield return new(new(cut.End.X, cut.Position.Y), new(part.End.X - cut.End.X, cut.Size.Y));
    }

    private void DrawArrow(Vector2 from, Vector2 to)
    {
        Vector2 aside = (from + to) / 2 + (to - from).Orthogonal() * Bend, ahead = (to - aside).Normalized(), neck = to - ahead * Head * .7f, wing = ahead.Orthogonal() * Head * .55f;
        Vector2[] way = [.. Enumerable.Range(0, Smooth + 1).Select(step => from.Lerp(aside, step / (float)Smooth).Lerp(aside.Lerp(neck, step / (float)Smooth), step / (float)Smooth))];
        Vector2[] head = [to, to - ahead * Head + wing, neck, to - ahead * Head - wing];
        DrawPolyline(way, Colours.Ink, Rim, antialiased: true);
        DrawPolyline([.. head, to], Colours.Ink, Rim - Arrow, antialiased: true);
        DrawPolyline(way, Colours.Picked, Arrow, antialiased: true);
        DrawColoredPolygon(head, Colours.Picked);
    }

    private Sheet Label(Line says, Weight weight)
    {
        string text = _kit.Book.Say(says);
        float natural = Words.WidthOf(text, TextSize.Strong, weight);
        Sheet label = new(SheetKind.Tip) { MouseFilter = MouseFilterEnum.Ignore, MouseBehaviorRecursive = MouseBehaviorRecursiveEnum.Disabled };
        label.Inside.AddChild(new Words(text, TextSize.Strong, weight) { Wraps = natural > Widest, CustomMinimumSize = new(Math.Min(natural, Widest), 0) });
        AddChild(label);
        label.ResetSize();
        return label;
    }
}
