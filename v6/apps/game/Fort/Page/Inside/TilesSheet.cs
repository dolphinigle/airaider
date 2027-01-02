using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of a building that makes goods: how its work comes together, its toggles, the tiles, its goods as brushes, and what they are made of.</summary>
internal sealed partial class TilesSheet : PaintedSheet
{
    private const int UsesInARow = 8, FewUses = 6, MostLarge = 12;
    private readonly Action<Key<Good>> _opens;
    private readonly List<BrushRow> _brushes = [];
    private readonly Control _foot = new() { MouseFilter = MouseFilterEnum.Ignore };

    public TilesSheet(KitTools kit, Playing playing) : base(kit, playing)
    {
        _opens = playing.ShowsGood;
        AddChild(_foot);
    }

    protected override GridView TilesOf(InsideView view) => view.Tiles!.Grid;
    protected override TilesPlan PlanOf(InsideView view) => TilesPlan.WithGoods(PlacesOf(view.Tiles!.Grid), view.Tiles.Brushes.Count, view.Toggles is not null, Size);
    protected override Seq<TileFace> FacesOf(InsideView view) => view.Tiles!.Brushes.Select(brush => new TileFace(PictureOf(view.Building, brush), "goods/" + brush.Good.Good, brush.Good.Name)).ToSeq();

    protected override void LayBelow(InsideView view)
    {
        Kit.Turns.Take(this, () => LayBrushes(view.Tiles!));
        Kit.Turns.Take(this, () => LayFoot(view.Tiles!));
    }

    /// <summary>What the building's tile of it looks like; each way to make a good has its own.</summary>
    private static string PictureOf(Key<BuildingKind> building, BrushView brush) => brush switch
    {
        { Good.Good.Name: "wands" or "fine-wands" or "winterwear" } => $"icons/second-recipe-tiles/{building}-{brush.Good.Good}",
        { Way: > 1 } => $"icons/second-recipe-tiles/{building}-{brush.Good.Good}-{brush.Way}",
        _ => $"icons/goods-tiles/{building}-{brush.Good.Good}",
    };

    private void LayBrushes(TilesView tiles)
    {
        while (_brushes.Count < tiles.Brushes.Count)
        {
            int own = _brushes.Count;
            BrushRow row = new(Kit, () => Take(own));
            _brushes.Add(row);
            AddChild(row);
        }
        for (int at = 0; at < _brushes.Count; at++)
        {
            _brushes[at].Visible = at < tiles.Brushes.Count;
            if (at >= tiles.Brushes.Count) continue;
            BrushView brush = tiles.Brushes[at];
            Lie(_brushes[at], Plan!.Good(at));
            _brushes[at].Show(brush, tiles.Brushes.Count(other => other.Good.Good == brush.Good.Good) > 1, tiles.Auto.IsOn);
            _brushes[at].IsPicked = at == Brush;
        }
    }

    private void LayFoot(TilesView tiles)
    {
        Lie(_foot, Plan!.Foot);
        foreach (Node old in _foot.GetChildren()) old.QueueFree();
        ColorRect line = new() { Color = Colours.Faint with { A = .5f }, Size = new(Size.X, 2), MouseFilter = MouseFilterEnum.Ignore };
        _foot.AddChild(line);
        if (Brush is { } brush)
        {
            _foot.AddChild(new Wishes(Kit, tiles, brush, new(Size.X, TilesPlan.FootHigh - 6), Does) { Position = new(0, 6) });
            return;
        }
        int inARow = tiles.Uses.Count <= MostLarge ? FewUses : UsesInARow;
        float wide = Size.X / inARow, high = tiles.Uses.Count <= inARow ? 54 : 44;
        foreach ((int at, GoodView good) in tiles.Uses.Index())
        {
            UseCell cell = new(Kit, good, tiles.Uses.Count > MostLarge, () => _opens(good.Good));
            _foot.AddChild(cell);
            Lie(cell, new(at % inARow * wide, 8 + at / inARow * (high + 2), wide, high));
        }
    }

    /// <summary>Something the building's goods are made of: what there is, and how it changes.</summary>
    private sealed partial class UseCell : Pressable
    {
        public UseCell(KitTools kit, GoodView good, bool isSmall, Action opens) : base(kit, opens)
        {
            Tip = GoodsRow.TipOf(good);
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
        }

        public override void _Draw()
        {
            if (State is PressState.Under or PressState.Pressed) DrawRect(new(Vector2.Zero, Size), Colours.PickedCard);
            DrawFocus(new(Vector2.Zero, Size));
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
