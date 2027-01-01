using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A part of a building's sheet: it gets the whole page again after every command.</summary>
internal abstract partial class InsideSheet : Control
{
    /// <summary>Lays it anew for another size, or for what has changed.</summary>
    public abstract void Show(InsideView view);

    /// <returns>Whether Escape had something to put back.</returns>
    public virtual bool StepBack() => false;

    protected static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);
}

/// <summary>The sheet of a building that makes goods: how its work comes together, its toggles, the tiles, its goods as brushes, and what they are made of.</summary>
internal sealed partial class TilesSheet : InsideSheet
{
    private const int UsesInARow = 8, FewUses = 6, MostLarge = 12;
    private readonly KitTools _kit;
    private readonly Action<Command> _does;
    private readonly TileGrid _grid;
    private readonly RoundButton _clear;
    private readonly List<BrushRow> _brushes = [];
    private readonly Control _sum = new() { MouseFilter = MouseFilterEnum.Ignore }, _toggles = new() { MouseFilter = MouseFilterEnum.Ignore }, _foot = new() { MouseFilter = MouseFilterEnum.Ignore };
    private InsideView? _view;
    private (Seq<ToggleView>? Toggles, Seq<GoodView>? Goods, WorkSumView? Sum) _laid;
    private TilesPlan? _plan;
    private int? _brush;
    private int _first;

    public TilesSheet(KitTools kit, Playing playing)
    {
        (_kit, _does, MouseFilter) = (kit, does => playing.Does(does), MouseFilterEnum.Ignore);
        _grid = new(kit, _does, Take);
        _clear = new(kit, "buttons/clear-a-tile", Line.Of("fort-page/inside/clear"), 50, () => Clear(!_grid.Clears));
        foreach (Control part in new Control[] { _sum, _toggles, _grid, _foot, _clear }) AddChild(part);
        Resized += () => { if (_view is { } view) { _laid = default; Show(view); } };
    }

    /// <summary>The good that is picked as the brush.</summary>
    internal int? Brush => _brush;
    internal TileGrid Grid => _grid;

    public override void Show(InsideView view)
    {
        InsideView? before = _view;
        _view = view;
        if (Size.X <= 0) return;
        TilesView tiles = view.Tiles!;
        if (before?.Building != view.Building) (_brush, _first, _grid.Clears) = (null, 0, false);
        if (_brush >= tiles.Brushes.Count) _brush = null;
        _plan = new(tiles.Tiles.Count + Math.Max(1, tiles.Ghosts), tiles.Brushes.Count, view.Toggles is not null, Size);
        if (_first >= tiles.Tiles.Count + 1) _first = 0;
        LaySum(view, tiles);
        LayToggles(view);
        Lie(_grid, _plan.Tiles);
        _grid.Brush = _brush;
        _grid.Show(tiles, _plan, _first, view.Sum?.Skill is { } skill ? Signs.Of(skill.Key) : null);
        LayBrushes(tiles);
        LayFoot(tiles);
        _laid = (view.Toggles?.Toggles, view.ToggleGoods, view.Sum);
    }

    public override bool StepBack()
    {
        if (_brush is null && !_grid.Clears) return false;
        Take(null);
        Clear(false);
        return true;
    }

    internal void Take(int? brush)
    {
        _brush = brush == _brush ? null : brush;
        _grid.Clears = _clear.IsOn = false;
        Show(_view!);
    }

    private void Clear(bool isOn)
    {
        (_brush, _grid.Clears, _clear.IsOn) = (null, isOn, isOn);
        Show(_view!);
    }

    private void LaySum(InsideView view, TilesView tiles)
    {
        Lie(_sum, new(0, 0, Size.X, TilesPlan.SumHigh));
        Lie(_clear, new(Size.X - 52, 4, 50, 50));
        foreach (Node old in _sum.GetChildren()) old.QueueFree();
        if (view.Sum is { } sum)
        {
            SumLine line = new(_kit, sum);
            _sum.AddChild(line);
            Lie(line, new(0, 0, Size.X - 190, TilesPlan.SumHigh));
        }
        if (tiles.Tiles.Count < _plan!.OnAPage) return;
        int pages = tiles.Tiles.Count / _plan.OnAPage + 1, page = _first / _plan.OnAPage;
        SignButton back = new(_kit, "arrow", Line.Of("kit/before"), () => Turn((page + pages - 1) % pages), 40), on = new(_kit, "arrow", Line.Of("kit/next"), () => Turn((page + 1) % pages), 40) { IsMirrored = true };
        _sum.AddChild(back);
        _sum.AddChild(on);
        Lie(back, new(Size.X - 150, 9, 40, 40));
        Lie(on, new(Size.X - 104, 9, 40, 40));
    }

    private void Turn(int page)
    {
        _first = page * _plan!.OnAPage;
        Show(_view!);
    }

    private void LayToggles(InsideView view)
    {
        Lie(_toggles, _plan!.Toggles);
        if (_laid.Toggles == view.Toggles?.Toggles && _laid.Goods == view.ToggleGoods) return;
        ToggleRow.Fill(_kit, _toggles, view, _does);
    }

    private void LayBrushes(TilesView tiles)
    {
        while (_brushes.Count < tiles.Brushes.Count)
        {
            int own = _brushes.Count;
            BrushRow row = new(_kit, () => Take(own));
            _brushes.Add(row);
            AddChild(row);
        }
        for (int at = 0; at < _brushes.Count; at++)
        {
            _brushes[at].Visible = at < tiles.Brushes.Count;
            if (at >= tiles.Brushes.Count) continue;
            BrushView brush = tiles.Brushes[at];
            Lie(_brushes[at], _plan!.Good(at));
            _brushes[at].Show(brush, tiles.Brushes.Count(other => other.Good.Good == brush.Good.Good) > 1, tiles.Auto.IsOn);
            _brushes[at].IsPicked = at == _brush;
        }
    }

    private void LayFoot(TilesView tiles)
    {
        Lie(_foot, _plan!.Foot);
        foreach (Node old in _foot.GetChildren()) old.QueueFree();
        ColorRect line = new() { Color = Colours.Faint with { A = .5f }, Size = new(Size.X, 2), MouseFilter = MouseFilterEnum.Ignore };
        _foot.AddChild(line);
        if (_brush is { } brush)
        {
            _foot.AddChild(new Wishes(_kit, tiles, brush, new(Size.X, TilesPlan.FootHigh - 6), _does) { Position = new(0, 6) });
            return;
        }
        int inARow = tiles.Uses.Count <= MostLarge ? FewUses : UsesInARow;
        float wide = Size.X / inARow, high = tiles.Uses.Count <= inARow ? 54 : 44;
        foreach ((int at, GoodView good) in tiles.Uses.Index())
        {
            UseCell cell = new(_kit, good, isSmall: tiles.Uses.Count > MostLarge);
            _foot.AddChild(cell);
            Lie(cell, new(at % inARow * wide, 8 + at / inARow * (high + 2), wide, high));
        }
    }

    /// <summary>Something the building's goods are made of: what there is, and how it changes.</summary>
    private sealed partial class UseCell : Control
    {
        public UseCell(KitTools kit, GoodView good, bool isSmall)
        {
            MouseFilter = MouseFilterEnum.Pass;
            bool isOut = good.Stock <= Amount.Zero;
            Icon icon = new(kit, "goods/" + good.Good, null) { CustomMinimumSize = Vector2.Zero };
            Words stock = new(Numbers.Rounded(good.Stock), isSmall ? TextSize.Small : TextSize.Plain, Weight.Heavy) { Ink = isOut ? Colours.Bad : Colours.Ink, GivesWay = true };
            Words change = new(good.Change == Amount.Zero ? "" : Numbers.Change(good.Change), TextSize.Small, Weight.Bold) { Ink = good.Change < Amount.Zero ? Colours.Bad : Colours.Good, GivesWay = true };
            foreach (Control part in new Control[] { icon, stock, change }) AddChild(part);
            Resized += () =>
            {
                float side = isSmall ? 26 : Math.Min(Size.Y - 4, 42);
                Lie(icon, new(0, (Size.Y - side) / 2, side, side));
                Lie(stock, new(side + 3, 0, Size.X - side - 5, Size.Y * .55f));
                Lie(change, new(side + 3, Size.Y * .5f, Size.X - side - 5, Size.Y * .5f));
            };
            MouseEntered += () => kit.Tips.Show(kit, GoodsRow.TipOf(good), this);
            MouseExited += () => kit.Tips.Hide(this);
            TreeExiting += () => kit.Tips.Hide(this);
        }
    }
}

/// <summary>"12.4 × 1.7 = 21": the work of a building's people, how well it works, and what comes of it.</summary>
internal sealed partial class SumLine : HBoxContainer
{
    public SumLine(KitTools kit, WorkSumView sum)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddThemeConstantOverride("separation", 9);
        AddChild(new Icon(kit, sum.Skill is { } skill ? Signs.Of(skill.Key) : Signs.Numbers + "manpower", sum.Skill?.Name) { CustomMinimumSize = new(44, 44) });
        Add(Numbers.Exact(sum.Work), TextSize.Heading, Colours.Ink);
        Add(Numbers.Times(sum.Effectiveness), TextSize.Heading, Colours.Ink);
        Add("=", TextSize.Strong, Colours.Faint);
        AddChild(new Icon(kit, Signs.Numbers + "work", Line.Of("fort-page/inside/output")) { CustomMinimumSize = new(44, 44) });
        Add(Numbers.Exact(sum.Output), TextSize.Title, Colours.Ink);

        void Add(string says, TextSize size, Color ink) => AddChild(new Words(says, size, Weight.Heavy) { Ink = ink });
    }
}

/// <summary>A building's toggles side by side.</summary>
internal static class ToggleRow
{
    private const float Gap = 8;

    public static void Fill(KitTools kit, Control row, InsideView view, Action<Command> does)
    {
        foreach (Node old in row.GetChildren()) old.QueueFree();
        if (view.Toggles is not { } of) return;
        float wide = (row.Size.X - (of.Toggles.Count - 1) * Gap) / of.Toggles.Count;
        foreach ((int at, ToggleView toggle) in of.Toggles.Index())
            row.AddChild(new ToggleCell(kit, toggle, view.ToggleGoods.FirstOrDefault(good => good.Good == toggle.Good.Key), new(wide, row.Size.Y - 4), does) { Position = new(at * (wide + Gap), 0) });
    }
}
