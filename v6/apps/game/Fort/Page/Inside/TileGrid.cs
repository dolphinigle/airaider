using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>
/// The tiles of a building. With a good in hand as brush one paints by pressing and by drawing over them (point 2484); without one, a press takes up what the
/// tile is painted with. After the last stands the one that can be bought, before it as many pale ones as the work of its people would fill.
/// </summary>
internal sealed partial class TileGrid : Control
{
    private readonly KitTools _kit;
    private readonly Action<Command> _does;
    private readonly Action<int?> _takes;
    private readonly List<TileCell> _cells = [];
    private readonly ForSale _forSale;
    private TilesView? _view;
    private TilesPlan? _plan;
    private string? _skill;
    private int _first;
    private int? _under, _last;
    private bool _isPainting;

    /// <param name="takes">A tile's good is taken up as the brush.</param>
    public TileGrid(KitTools kit, Action<Command> does, Action<int?> takes)
    {
        (_kit, _does, _takes, FocusMode) = (kit, does, takes, FocusModeEnum.All);
        AddChild(_forSale = new(kit));
        MouseExited += () => Under(null);
        FocusExited += () => Under(null);
        FocusEntered += QueueRedraw;
    }

    /// <summary>What is painted with. Null: nothing, a press takes up.</summary>
    public int? Brush { get; set; }

    /// <summary>A press empties a tile.</summary>
    public bool Clears { get; set; }

    /// <param name="first">The first tile that is seen.</param>
    public void Show(TilesView view, TilesPlan plan, int first, string? skill)
    {
        (_view, _plan, _first, _skill) = (view, plan, first, skill);
        int seen = Math.Clamp(view.Tiles.Count - first, 0, plan.OnAPage);
        while (_cells.Count < seen)
        {
            TileCell cell = new(_kit, view.Building);
            _cells.Add(cell);
            AddChild(cell);
        }
        for (int at = 0; at < _cells.Count; at++)
        {
            _cells[at].Visible = at < seen;
            if (at >= seen) continue;
            TileView tile = view.Tiles[first + at];
            (_cells[at].Position, _cells[at].Size) = (plan.Tile(at).Position, plan.Tile(at).Size);
            _cells[at].Show(tile, tile.Brush is { } brush ? view.Brushes[brush] : null, skill);
        }
        int after = seen + GhostsOf(view, seen), places = plan.OnAPage;
        _forSale.Show(view, after < places && first + seen == view.Tiles.Count ? plan.Tile(after) : null);
        QueueRedraw();
    }

    // As far as the page has places, with one left for what can be bought.
    private int GhostsOf(TilesView view, int seen) => _first + seen < view.Tiles.Count ? 0 : Math.Clamp(view.Ghosts - 1, 0, Math.Max(0, _plan!.OnAPage - seen - 1));

    public override void _Draw()
    {
        if (_view is not { } view || _plan is not { } plan) return;
        int seen = _cells.Count(cell => cell.Visible), ghosts = GhostsOf(view, seen);
        for (int at = 0; at < ghosts; at++) Dashed.Draw(this, plan.Tile(seen + at).Grow(-2), Colours.Faint with { A = .6f }, 2);
        if (HasFocus(true) && _under is { } under) DrawRect(plan.Tile(under).Grow(3), Colours.Focus, false, 3);
    }

    public override void _GuiInput(InputEvent happened)
    {
        if (_plan is not { } plan) return;
        switch (happened)
        {
            case InputEventMouseButton { ButtonIndex: MouseButton.Left } button:
                (_isPainting, _last) = (button.Pressed, null);
                if (button.Pressed && plan.TileAt(button.Position) is { } pressed) Press(pressed, isDrawn: false);
                break;
            case InputEventMouseButton { ButtonIndex: MouseButton.Right, Pressed: true }: _takes(null); break;
            case InputEventMouseMotion motion:
                int? at = plan.TileAt(motion.Position);
                Under(at is { } there && IsThere(there) ? at : null);
                if (_isPainting && at is { } over) Press(over, isDrawn: true);
                return;
            case InputEventKey { Pressed: true }:
                int now = _under ?? 0;
                int? to = happened.IsActionPressed("ui_right", true) ? now + 1 : happened.IsActionPressed("ui_left", true) ? now - 1 : happened.IsActionPressed("ui_down", true) ? now + plan.InARow
                    : happened.IsActionPressed("ui_up", true) ? now - plan.InARow : null;
                if (to is { } next && IsThere(next)) Under(next);
                else if (happened.IsActionPressed("ui_accept") && _under is { } chosen) (_, _last) = (Press(chosen, isDrawn: false), null);
                else return;
                break;
            default: return;
        }
        AcceptEvent();
    }

    private bool IsThere(int place) => place >= 0 && (place < _cells.Count && _cells[place].Visible || _forSale.Visible && _plan!.Tile(place).Position == _forSale.Position);

    private bool Press(int place, bool isDrawn)
    {
        if (_last == place || _view is not { } view) return false;
        _last = place;
        if (place >= _cells.Count || !_cells[place].Visible)
        {
            if (isDrawn || !IsThere(place)) return false;
            _kit.Sound(view.Buys is null ? "deny" : "click");
            if (view.Buys is { } buys) _does(buys);
            return true;
        }
        TileView tile = view.Tiles[_first + place];
        if (Clears || Brush is not null)
        {
            if (tile.Brush == (Clears ? null : Brush)) return false;
            _kit.Sound("click");
            _does(view.Paint(tile.Number, Clears ? null : Brush));
        }
        else if (!isDrawn && tile.Brush is { } painted)
        {
            _kit.Sound("toggle");
            _takes(painted);
        }
        return true;
    }

    private void Under(int? place)
    {
        if (_under == place) return;
        if (_under is { } before && before < _cells.Count) _cells[before].IsUnder = false;
        _under = place;
        _forSale.IsUnder = false;
        MouseDefaultCursorShape = place is null ? CursorShape.Arrow : CursorShape.PointingHand;
        _kit.Tips.Hide(this);
        QueueRedraw();
        if (place is not { } now) return;
        Tip? tip;
        if (now < _cells.Count && _cells[now].Visible)
        {
            _cells[now].IsUnder = true;
            tip = _cells[now].TipNow();
        }
        else
        {
            _forSale.IsUnder = true;
            tip = new(Line.Of("fort-page/inside/one-more-tile"), _view!.Ghosts > 0 ? Line.Of("fort-page/inside/more-work", ("tiles", Amount.Of(_view.Ghosts))) : null);
        }
        if (tip is not null) _kit.Tips.Show(_kit, tip, this);
    }

    public override void _ExitTree() => _kit.Tips.Hide(this);

    /// <summary>The tile that can be bought, with its price.</summary>
    private sealed partial class ForSale : Control
    {
        private readonly PlusSign _plus = new() { Color = Colours.Faint, MouseFilter = MouseFilterEnum.Ignore };
        private readonly Icon _gold;
        private readonly Words _price = new("", TextSize.Plain, Weight.Heavy);

        public ForSale(KitTools kit)
        {
            MouseFilter = MouseFilterEnum.Ignore;
            _gold = new(kit, "company-numbers/gold", null) { CustomMinimumSize = Vector2.Zero };
            foreach (Control part in new Control[] { _plus, _gold, _price }) AddChild(part);
        }

        public bool IsUnder { get; set { field = value; QueueRedraw(); } }

        public void Show(TilesView view, Rect2? where)
        {
            Visible = where is not null;
            if (where is not { } box) return;
            (Position, Size) = (box.Position, box.Size);
            (_price.Text, _price.Ink) = (Numbers.Rounded(view.Price.HowMuch), view.Buys is null ? Colours.Bad : Colours.Ink);
            float coin = Size.X < 90 ? 24 : 32, wide = Words.WidthOf(_price.Text, TextSize.Plain, Weight.Heavy), left = (Size.X - coin - 2 - wide) / 2, plus = Size.Y * .42f;
            (_plus.Position, _plus.Size) = (new((Size.X - plus) / 2, Size.Y * .08f), new(plus, plus));
            (_gold.Position, _gold.Size) = (new(left, Size.Y * .56f), new(coin, coin));
            (_price.Position, _price.Size) = (new(left + coin + 2, _gold.Position.Y), new(wide, coin));
            QueueRedraw();
        }

        public override void _Draw()
        {
            Rect2 box = new Rect2(Vector2.Zero, Size).Grow(-2);
            DrawRect(box, IsUnder ? Colours.PickedCard : Colours.Card with { A = .6f });
            Dashed.Draw(this, box, Colours.Focus, 3);
        }
    }
}

/// <summary>The dashed rim of what isn't there yet.</summary>
internal static class Dashed
{
    public static void Draw(CanvasItem on, Rect2 box, Color ink, float thick)
    {
        Vector2[] corners = [box.Position, new(box.End.X, box.Position.Y), box.End, new(box.Position.X, box.End.Y)];
        for (int side = 0; side < corners.Length; side++) on.DrawDashedLine(corners[side], corners[(side + 1) % corners.Length], ink, thick, 9);
    }
}
