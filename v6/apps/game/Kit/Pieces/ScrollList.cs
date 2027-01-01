using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>
/// Rows or cards of one height, as many as there are. Only those in sight exist; while it scrolls they are filled anew, so a thousand rows cost as much as ten.
/// </summary>
public sealed partial class ScrollList : Control
{
    private const float Bar = 24, Gap = 12, LeastHandle = 60;
    private readonly Func<Control> _make;
    private readonly Action<Control, int> _fill;
    private readonly float _rowHigh;
    private readonly List<(Control Row, int Holds)> _rows = [];
    private readonly Control _sight = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Pass };
    private readonly Words _empty;
    private float? _heldAt;

    /// <param name="make">One empty row.</param>
    /// <param name="fill">Puts what stands at a place into a row that may have held another.</param>
    /// <param name="ifEmpty">What it says when there is nothing in it.</param>
    public ScrollList(KitTools kit, float rowHigh, Func<Control> make, Action<Control, int> fill, Line ifEmpty)
    {
        (_rowHigh, _make, _fill) = (rowHigh, make, fill);
        SizeFlagsHorizontal = SizeFlags.ExpandFill;
        SizeFlagsVertical = SizeFlags.ExpandFill;
        _empty = new(kit, ifEmpty, TextSize.Plain) { Align = HorizontalAlignment.Center, Ink = Colours.Faint, GivesWay = true, Visible = false };
        AddChild(_sight);
        AddChild(_empty);
        Resized += LayOut;
    }

    public int Columns { get; init; } = 1;
    public int Count { get; private set; }
    /// <summary>The first that is seen for the most part.</summary>
    public int First => Math.Clamp((int)((Place + _rowHigh / 2) / Each) * Columns, 0, Math.Max(0, Count - 1));
    /// <summary>Others are in sight now.</summary>
    public event Action? Scrolled;
    /// <summary>How far it is scrolled, in pixels. Who opens the list again gives back what stood here.</summary>
    public float Place { get; private set; }

    /// <summary>What it lists is another now. It stays where it is as far as it can.</summary>
    public void Show(int count, float? place = null)
    {
        Count = count;
        Place = place ?? Place;
        for (int i = 0; i < _rows.Count; i++) _rows[i] = (_rows[i].Row, -1);
        _empty.Visible = count == 0;
        LayOut();
    }

    public void ScrollTo(float place)
    {
        Place = Math.Clamp(place, 0, Farthest);
        PlaceRows();
        QueueRedraw();
        Scrolled?.Invoke();
    }

    /// <summary>Scrolls just so far that this one is whole in sight.</summary>
    public void Reveal(int at)
    {
        float top = at / Columns * Each;
        ScrollTo(Math.Clamp(Place, top + _rowHigh - Size.Y, top));
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (happened is InputEventMouseButton { Pressed: true, ButtonIndex: MouseButton.WheelUp or MouseButton.WheelDown } wheel && Farthest > 0)
        {
            ScrollTo(Place + (wheel.ButtonIndex == MouseButton.WheelDown ? 1 : -1) * Each);
            AcceptEvent();
        }
        else if (happened is InputEventMouseButton { ButtonIndex: MouseButton.Left } press) Hold(press);
        else if (happened is InputEventMouseMotion motion && _heldAt is { } held) ScrollTo((motion.Position.Y - held) / (Size.Y - Handle) * Farthest);
    }

    public override void _Draw()
    {
        if (Farthest <= 0) return;
        // The bar is drawn lying down: turned by a quarter it stands.
        DrawSetTransform(new(Size.X, 0), MathF.PI / 2);
        Drawn.Of("scroll-bar").Print(this, new(0, 0, Size.Y, Bar), Colours.Rest with { Ground = Colours.Sunk });
        Rect2 handle = new(HandleAt, 1, Handle, Bar - 2);
        Drawn.Of("scroll-handle").Print(this, handle, _heldAt is null ? Colours.Rest : Colours.Pressed);
        Drawn.Of("scroll-grip").Stamp(this, new Rect2(handle.GetCenter() - new Vector2(14, 6), 28, 12), Colours.Ink);
        DrawSetTransform(Vector2.Zero);
    }

    private float Each => _rowHigh + Gap;
    private int Lines => (Count + Columns - 1) / Columns;
    private float Farthest => Math.Max(0, Lines * Each - Gap - Size.Y);
    private float Handle => Math.Max(LeastHandle, Size.Y * Size.Y / (Farthest + Size.Y));
    private float HandleAt => Farthest <= 0 ? 0 : Place / Farthest * (Size.Y - Handle);

    private void Hold(InputEventMouseButton press)
    {
        _heldAt = null;
        if (press.Pressed && Farthest > 0 && press.Position.X >= Size.X - Bar)
        {
            bool isOnHandle = press.Position.Y >= HandleAt && press.Position.Y <= HandleAt + Handle;
            _heldAt = isOnHandle ? press.Position.Y - HandleAt : Handle / 2;
            if (!isOnHandle) ScrollTo((press.Position.Y - Handle / 2) / (Size.Y - Handle) * Farthest);
        }
        AcceptEvent();
        QueueRedraw();
    }

    private void LayOut()
    {
        if (Size.Y <= 0) return;
        _sight.Size = new(Size.X - (Farthest > 0 ? Bar + Gap : 0), Size.Y);
        _empty.Size = Size;
        // One line more than fits, for the two that are half in sight.
        int wanted = Math.Min(Count, ((int)(Size.Y / Each) + 2) * Columns);
        while (_rows.Count < wanted)
        {
            Control row = _make();
            _sight.AddChild(row);
            _rows.Add((row, -1));
        }
        while (_rows.Count > wanted)
        {
            _rows[^1].Row.QueueFree();
            _rows.RemoveAt(_rows.Count - 1);
        }
        ScrollTo(Place);
    }

    private void PlaceRows()
    {
        if (_rows.Count == 0) return;
        int first = Math.Clamp((int)(Place / Each) * Columns, 0, Math.Max(0, (Lines - (_rows.Count + Columns - 1) / Columns) * Columns));
        float wide = (_sight.Size.X - (Columns - 1) * Gap) / Columns;
        for (int at = first; at < first + _rows.Count; at++)
        {
            // Each place always comes to the same row, so while scrolling only the new ones are filled.
            int own = at % _rows.Count;
            (Control row, int holds) = _rows[own];
            row.Visible = at < Count;
            if (at >= Count) continue;
            if (holds != at)
            {
                _fill(row, at);
                _rows[own] = (row, at);
            }
            row.Position = new(at % Columns * (wide + Gap), MathF.Round(at / Columns * Each - Place));
            row.Size = new(wide, _rowHigh);
        }
    }
}
