using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of a building with tiles: how its work comes together, its toggles, and the tiles, which are painted with what one has in hand. What lies below them is each sheet's own.</summary>
internal abstract partial class PaintedSheet : InsideSheet
{
    private readonly Control _sum = new() { MouseFilter = MouseFilterEnum.Ignore }, _toggles = new() { MouseFilter = MouseFilterEnum.Ignore };
    private InsideView? _view;
    private (Seq<ToggleView>? Toggles, Seq<GoodView>? Goods) _laid;
    private int _first;

    protected PaintedSheet(KitTools kit, Playing playing, Func<Action<Command>, Action<int?>, TileGrid>? grid = null)
    {
        (Kit, Does, MouseFilter) = (kit, does => playing.Does(does), MouseFilterEnum.Ignore);
        Grid = grid?.Invoke(Does, Take) ?? new(kit, Does, Take);
        foreach (Control part in new Control[] { _sum, _toggles, Grid }) AddChild(part);
        Resized += () => { if (_view is { } view) { _laid = default; Show(view); } };
    }

    /// <summary>What is picked as the brush.</summary>
    internal int? Brush { get; private set; }
    internal TileGrid Grid { get; }
    protected KitTools Kit { get; }
    protected Action<Command> Does { get; }
    protected TilesPlan? Plan { get; private set; }

    protected abstract GridView TilesOf(InsideView view);
    protected abstract TilesPlan PlanOf(InsideView view);
    /// <summary>What each of its brushes paints.</summary>
    protected abstract Seq<TileFace> FacesOf(InsideView view);
    /// <summary>In turns of this sheet.</summary>
    protected abstract void LayBelow(InsideView view);

    /// <summary>How many places the tiles need: with the one for sale, and those that its people could fill.</summary>
    protected static int PlacesOf(GridView tiles) => tiles.Tiles.Count + Math.Max(1, tiles.Ghosts);

    public override void Show(InsideView view)
    {
        InsideView? before = _view;
        _view = view;
        if (Size.X <= 0) return;
        GridView tiles = TilesOf(view);
        if (before?.Building != view.Building) (Brush, _first) = (null, 0);
        if (Brush >= tiles.Recipes.Count) Brush = null;
        Plan = PlanOf(view);
        if (_first >= tiles.Tiles.Count + 1) _first = 0;
        LaySum(view, tiles);
        Lie(Grid, Plan.Tiles);
        Grid.Brush = Brush;
        Grid.Show(tiles, FacesOf(view), Plan, _first, view.Sum?.Skill is { } skill ? Signs.Of(skill.Key) : null);
        Kit.Turns.Forget(this);
        Kit.Turns.Take(this, () => LayToggles(view));
        LayBelow(view);
    }

    public override bool StepBack()
    {
        if (Brush is null) return false;
        Take(null);
        return true;
    }

    /// <summary>In hand; taken once more, or none, it is put away.</summary>
    internal virtual void Take(int? brush)
    {
        Brush = brush == Brush ? null : brush;
        if (_view is { } view) Show(view);
    }

    private void LaySum(InsideView view, GridView tiles)
    {
        Lie(_sum, new(0, 0, Size.X, TilesPlan.SumHigh));
        foreach (Node old in _sum.GetChildren()) old.QueueFree();
        if (view.Sum is { } sum)
        {
            SumLine line = new(Kit, sum);
            _sum.AddChild(line);
            Lie(line, new(0, 0, Size.X - 110, TilesPlan.SumHigh));
        }
        if (tiles.Tiles.Count < Plan!.OnAPage) return;
        int pages = tiles.Tiles.Count / Plan.OnAPage + 1, page = _first / Plan.OnAPage;
        SignButton back = new(Kit, "arrow", Line.Of("kit/before"), () => Turn((page + pages - 1) % pages), 40), on = new(Kit, "arrow", Line.Of("kit/next"), () => Turn((page + 1) % pages), 40) { IsMirrored = true };
        _sum.AddChild(back);
        _sum.AddChild(on);
        Lie(back, new(Size.X - 94, 9, 40, 40));
        Lie(on, new(Size.X - 46, 9, 40, 40));
    }

    private void Turn(int page)
    {
        _first = page * Plan!.OnAPage;
        Show(_view!);
    }

    private void LayToggles(InsideView view)
    {
        Lie(_toggles, Plan!.Toggles);
        if (_laid.Toggles == view.Toggles?.Toggles && _laid.Goods == view.ToggleGoods) return;
        ToggleRow.Fill(Kit, _toggles, view, Does);
        _laid = (view.Toggles?.Toggles, view.ToggleGoods);
    }
}
