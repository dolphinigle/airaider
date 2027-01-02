using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Report;

/// <summary>Along the foot of the report: every building that made something, with its good, and what is left of it when the week's use is taken off. Where there are few, the others of the fort stand behind them.</summary>
internal sealed partial class MadeRow : ReportPart
{
    public const float Wide = 1010, High = 138;
    private const int Most = 9, ButtonTakes = 2;

    public MadeRow(KitTools kit, WeekReportView report, Extra extra) : base(kit)
    {
        MadeThere[] all = [.. report.Buildings.Where(one => one.Made is not null)];
        bool isAll = all.Length <= Most;
        MadeThere[] shown = [.. report.Buildings.Take(isAll ? Most : Most - ButtonTakes)];
        float each = Wide / Most;
        foreach ((int i, MadeThere one) in shown.Index()) Put(new MadeTile(kit, one), i * each, (High - MadeTile.Whole.Y) / 2, MadeTile.Whole.X, MadeTile.Whole.Y);
        if (isAll) return;
        MoreButton more = new(kit, all.Length - shown.Length, extra, () => [.. all.Select(one => new MadeTile(kit, one))], 760);
        Put(more, Wide - more.Size.X, (High - MoreButton.High) / 2, more.Size.X, MoreButton.High);
    }
}

/// <summary>A building as it stands, of its own tier, with the good it made, and the good's net of the week (D-1103 point 4724).</summary>
internal sealed partial class MadeTile : ReportPart
{
    public static readonly Vector2 Whole = new(104, 112);
    private const float RoomHigh = 70, RoomWide = 92, Good = 46;

    public MadeTile(KitTools kit, MadeThere made) : base(kit)
    {
        (Size, MouseFilter) = (Whole, MouseFilterEnum.Pass);
        this.Tells(kit, new Tip(made.Name) { Rows = made.Made is { } row ? [new(row.Name, row.Net)] : [] });
        Put(new PictureBox(kit, $"fort/increase-tier/{made.Building.Kind}-t{made.Building.Tier}"), 3, 3, RoomWide, RoomHigh);
        if (made.Made is not { } good) return;
        Put(new Icon(kit, Signs.OfMade(good.Good), null), Whole.X - Good, RoomHigh - Good * .62f, Good, Good);
        Write(Numbers.Change(good.Net), TextSize.Strong, new(0, RoomHigh + 6, RoomWide + 6, 34), HorizontalAlignment.Center, good.Net < Amount.Zero ? Colours.Bad : good.Net > Amount.Zero ? Colours.Good : Colours.Ink);
    }
}

/// <summary>A building as its own room seen from the front, in an ink frame.</summary>
internal sealed partial class RoomTile : Control
{
    private const float Frame = 3;

    public RoomTile(KitTools kit, BuildingHere building, Key<Season> season)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        PictureBox room = new(kit, NoticePicture.RoomOf(kit, new(null, (building.Kind, building.Tier)), season), fills: true);
        AddChild(room);
        Resized += () => room.Size = Size;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => GetChild<PictureBox>(0).Size = Size;

    public override void _Draw() => DrawRect(new Rect2(Vector2.Zero, Size).Grow(Frame), Colours.Ink);
}
