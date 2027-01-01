using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>A tile: the picture of what is made on it, its good's icon, how full its week is, and what stops it. The grid around it takes the presses.</summary>
internal sealed partial class TileCell : Control
{
    private const float Large = 120;
    private static readonly Color Dimmed = new(.74f, .71f, .68f);
    private readonly PictureBox _picture;
    private readonly Front _front;
    private readonly Icon _good, _stop;
    private readonly Words _says;
    private TileView? _view;
    private BrushView? _brush;
    private bool _isUnder;

    public TileCell(KitTools kit, Key<BuildingKind> building)
    {
        (Building, MouseFilter) = (building, MouseFilterEnum.Ignore);
        _picture = new(kit, EmptyOf(building), fills: true);
        _front = new(this) { MouseFilter = MouseFilterEnum.Ignore };
        _good = new(kit, "goods/iron", null) { CustomMinimumSize = Vector2.Zero, MouseFilter = MouseFilterEnum.Ignore };
        _stop = new(kit, "goods/iron", null) { CustomMinimumSize = Vector2.Zero, MouseFilter = MouseFilterEnum.Ignore };
        _says = new("", TextSize.Small, Weight.Heavy);
        foreach (Control part in new Control[] { _picture, _front, _good, _stop, _says }) AddChild(part);
        Resized += Place;
    }

    public Key<BuildingKind> Building { get; }

    public bool IsUnder { set { if (_isUnder == value) return; _isUnder = value; _front.QueueRedraw(); } }

    public void Show(TileView view, BrushView? brush, string? skill)
    {
        if (_view == view && _brush?.Good.Good == brush?.Good.Good && _brush?.Way == brush?.Way) return;
        (_view, _brush) = (view, brush);
        _picture.Key = brush is null ? EmptyOf(Building) : view.State == TileState.OutOfSeason ? $"icons/embassy-empty-and-winter-tiles/winter-{Building}" : PictureOf(Building, brush);
        _picture.Modulate = view.State is TileState.Worked or TileState.Comes or TileState.Empty or TileState.OutOfSeason ? Colors.White : Dimmed;
        _good.Visible = brush is not null;
        if (brush is not null) _good.Key = "icons/goods/" + brush.Good.Good;
        (string? stop, string says) = view.State switch
        {
            TileState.Short => ("goods/" + view.Missing[0].Key, ""),
            TileState.NeedsLevel => (skill, $"{view.Level}"),
            TileState.Rests => ("states-of-things-and-buildings/at-rest", ""),
            TileState.Full => ("buttons/keep-in-stock", ""),
            TileState.OutOfSeason => ("time/winter", ""),
            _ => (null, ""),
        };
        _stop.Visible = stop is not null;
        if (stop is not null) _stop.Key = "icons/" + stop;
        (_says.Text, _says.Ink) = (says, Colours.Bad);
        Place();
    }

    /// <summary>What is made on it and how much; else why nothing is.</summary>
    public Tip? TipNow()
    {
        if (_view is not { } view) return null;
        if (_brush is not { } brush) return new(Line.Of("fort-page/inside/empty-tile"));
        Line? why = view.State switch
        {
            TileState.Comes => Line.Of("fort-page/inside/comes"),
            TileState.Rests => Line.Of("fort-page/inside/rests"),
            TileState.Full => Line.Of("fort-page/inside/full"),
            TileState.OutOfSeason => Line.Of("fort-page/inside/winter"),
            TileState.NeedsLevel => Line.Of("fort-page/inside/needs-level", ("level", Amount.Of(view.Level!.Value))),
            TileState.Short => Line.Of("fort-page/inside/lacks", ("what", view.Missing.Select(good => good.Name).Aggregate((one, next) => Line.Of("stock/and-also", ("first", one), ("next", next))))),
            _ => null,
        };
        return new(brush.Good.Name, why) { Rows = view.Makes > Amount.Zero ? [new(Line.Of("fort-page/inside/a-week"), view.Makes)] : [] };
    }

    /// <summary>What the building's tile of it looks like; each way to make a good has its own.</summary>
    private static string PictureOf(Key<BuildingKind> building, BrushView brush) => brush switch
    {
        { Good.Good.Name: "wands" or "fine-wands" or "winterwear" } => $"icons/second-recipe-tiles/{building}-{brush.Good.Good}",
        { Way: > 1 } => $"icons/second-recipe-tiles/{building}-{brush.Good.Good}-{brush.Way}",
        _ => $"icons/goods-tiles/{building}-{brush.Good.Good}",
    };

    private static string EmptyOf(Key<BuildingKind> building) => $"icons/embassy-empty-and-winter-tiles/empty-{building}";

    private void Place()
    {
        if (Size.X <= 0) return;
        bool isLarge = Size.X >= Large;
        float good = isLarge ? 46 : 31, stop = isLarge ? 44 : 27, says = _says.Text == "" ? 0 : Words.WidthOf(_says.Text, TextSize.Small, Weight.Heavy);
        Lie(_picture, new(Vector2.Zero, Size));
        Lie(_front, new(Vector2.Zero, Size));
        Lie(_good, new(5, 5, good - 2, good - 2));
        Lie(_stop, new(Size.X - stop - says - 6, Size.Y - Bar - stop - 5, stop, stop));
        Lie(_says, new(Size.X - says - 5, _stop.Position.Y, says, stop));
        _front.QueueRedraw();
    }

    private float Bar => Size.X >= Large ? 12 : 8;

    private static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);

    /// <summary>What is drawn over the picture and under the icons.</summary>
    private sealed partial class Front(TileCell tile) : Control
    {
        private const float Edge = 2;

        public override void _Draw()
        {
            if (tile._view is not { } view) return;
            Rect2 box = new(Vector2.Zero, Size);
            float full = (float)view.Filled.Parts / Share.Whole, bar = tile.Bar;
            if (tile._brush is not null)
            {
                // What of the week isn't worked lies in the shade.
                if (view.State == TileState.Worked && full < 1) DrawRect(new(Size.X * full, 0, Size.X * (1 - full), Size.Y - bar), Colours.Shade with { A = .5f });
                DrawRect(new(0, Size.Y - bar, Size.X, bar), Colours.Plate);
                DrawRect(new(0, Size.Y - bar, Size.X * (view.State == TileState.Comes ? 1 : full), bar), view.State == TileState.Comes ? Colours.Gilt : Colours.GoodOnDark);
                Disc(tile._good);
            }
            if (view.State is TileState.Short or TileState.NeedsLevel or TileState.Rests or TileState.Full or TileState.OutOfSeason)
            {
                Rect2 pill = new Rect2(tile._stop.Position, new(Size.X - 3 - tile._stop.Position.X, tile._stop.Size.Y)).Grow(2);
                StyleBoxFlat ground = new() { BgColor = Colours.Card, BorderColor = view.IsStopped ? Colours.Bad : Colours.Ink, AntiAliasing = true };
                ground.SetCornerRadiusAll((int)(pill.Size.Y / 2));
                ground.SetBorderWidthAll(2);
                DrawStyleBox(ground, pill);
            }
            DrawRect(box.Grow(-Edge / 2), Colours.Ink, false, Edge);
            if (view.IsStopped) DrawRect(box.Grow(-2), Colours.Bad, false, 4);
            if (!tile._isUnder) return;
            DrawRect(box, Colors.White with { A = .16f });
            DrawRect(box.Grow(-1), Colours.Picked, false, 3);
        }

        private void Disc(Control icon)
        {
            DrawCircle(icon.Position + icon.Size / 2, icon.Size.X / 2 + 2, Colours.Ink, antialiased: true);
            DrawCircle(icon.Position + icon.Size / 2, icon.Size.X / 2 + .5f, Colours.Card, antialiased: true);
        }
    }
}
