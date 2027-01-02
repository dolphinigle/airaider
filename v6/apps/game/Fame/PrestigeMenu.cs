using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fame;

/// <summary>
/// The Prestige menu (concept-art.md, "The Prestige screens"), a gallery of its own: at the left what there is of it, at the right every tier with its painting and
/// what its steps give. It opens with the next tier lowest and the one the company holds above it (D-1103 point 4813).
/// </summary>
internal sealed partial class PrestigeMenu : Control, IOpenPage
{
    private const float Wide = 1920, High = 1080, WallLeft = 530, WallTop = 150, WallRight = 1866, RowGap = 4;
    // The carved panel is part of the painted wall.
    private static readonly Rect2 Panel = new(62, 118, 348, 808);

    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Paintings _paintings;
    private readonly TopBar _bar;
    /// <summary>Laid out for 1920 x 1080, in the middle of whatever is there.</summary>
    private readonly Control _sheet = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly PictureBox _around;
    private readonly PrestigeSide _side;
    private readonly ScrollList _wall;
    private readonly WordButton _earlier;
    private readonly SignButton _toNow;
    private readonly Control _back;
    private PaintingOpened? _opened;
    private PrestigePageView? _shown;
    private (Amount, Key<Season>)? _beside;

    public PrestigeMenu(KitTools kit, Playing playing, Paintings paintings, Action<Key<BuildingKind>> inside, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _paintings) = (kit, playing, paintings);
        _bar = new(kit, goes);
        _back = WayBack.Of(kit, closes);
        _around = new(kit, "prestige/menu-gallery", fills: true) { Modulate = new(.3f, .27f, .27f) };
        // The top bar lies over the topmost of the painted beam.
        Lie(new PictureBox(kit, "prestige/menu-gallery"), new(0, TopBar.High / 2, Wide, High));
        Lie(_side = new(kit, inside), Panel);
        Lie(_wall = new(kit, TierRow.High, () => new TierRow(kit, paintings, LookAt), (row, at) => ((TierRow)row).Show(_shown!, at), Line.Of("prestige/nobody-knows-us")) { Gap = RowGap }, new(WallLeft, WallTop, WallRight - WallLeft, High - WallTop));
        Lie(_earlier = new(kit, Line.Of("prestige/earlier"), () => _wall.ScrollTo(_wall.Place - 2 * (TierRow.High + RowGap)), size: ButtonSize.Small), new((WallLeft + WallRight) / 2 - 90, 62, 180, 46));
        Lie(_toNow = SignButton.WithIcon(kit, Signs.Numbers + "prestige", Line.Of("prestige/to-now"), ToNow, 64), new(WallRight - 24, High - 96, 64, 64));
        _wall.Scrolled += ShowWays;
        _paintings.Came += ShowPaintings;
    }

    public override void _Ready()
    {
        // The way back last: whatever lies over it takes its clicks.
        foreach (Control part in new Control[] { _around, _sheet, _bar, _back }) AddChild(part);
        Resized += Place;
        Place();
    }

    public override void _ExitTree() => _paintings.Came -= ShowPaintings;

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Dark);

    public void Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        if (_playing.Game()?.PrestigePage() is { } view) Show(view, fort.Bar.Prestige.Change, fort.Bar.Season);
    }

    public bool StepBack()
    {
        if (_opened is null) return false;
        _opened.QueueFree();
        _opened = null;
        return true;
    }

    /// <summary>To the row of the tier that is held.</summary>
    internal void ToNow() => _wall.ScrollTo(Above * (TierRow.High + RowGap));

    /// <summary>Three rows are in sight, and the tier that is held is the middle one.</summary>
    private int Above => Math.Max(0, (_shown?.Now ?? 0) - 1);

    internal void LookAt(TierOnWall tier)
    {
        StepBack();
        TierOnWall[] painted = [.. _shown!.Tiers.Where(one => one == tier || one.Week is not null && _paintings.Has(one.Key))];
        _opened = new(_kit, _paintings, painted, Array.IndexOf(painted, tier), () => StepBack());
        // Before it is in the tree: there it would keep the size it has, which is none (D-1103 point 4804).
        _opened.SetAnchorsPreset(LayoutPreset.FullRect);
        AddChild(_opened);
    }

    private void Show(PrestigePageView view, Amount change, Key<Season> season)
    {
        if (view != _shown || _beside != (change, season)) _side.Show(view, change, season);
        _beside = (change, season);
        if (view == _shown) return;
        bool isFirst = _shown is null;
        _shown = view;
        _wall.Show(view.Tiers.Count);
        if (isFirst) ToNow();
        ShowWays();
    }

    private void ShowPaintings()
    {
        if (_shown is { } view) _wall.Show(view.Tiers.Count);
    }

    /// <summary>What leads up to the tiers before, and back to the one that is held, as long as they aren't in sight.</summary>
    private void ShowWays()
    {
        _earlier.Visible = _wall.First > 0;
        _toNow.Visible = Math.Abs(_wall.First - Above) > 1;
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        (_bar.Position, _bar.Size) = (Vector2.Zero, new(Size.X, TopBar.High));
        (_around.Position, _around.Size) = (Vector2.Zero, Size);
        _sheet.Position = ((Size - new Vector2(Wide, High)) / 2).Round();
        if (_shown is not null) ToNow();
    }

    private void Lie(Control part, Rect2 place)
    {
        (part.Position, part.Size) = (place.Position, place.Size);
        _sheet.AddChild(part);
    }
}
