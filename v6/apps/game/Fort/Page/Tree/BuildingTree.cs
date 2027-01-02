using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>
/// All buildings on one sheet of paper under the top bar, from the company's banner outwards (concept-art.md): in full colour what stands, with its tier, and
/// what can be built; pale what is closed. The picked one tells about itself at the right.
/// </summary>
internal sealed partial class BuildingTree : Control
{
    internal const float PanelWide = 414;
    private const float Strip = 48;
    private readonly KitTools _kit;
    private readonly FortStage _stage;
    private readonly RoomPictures _rooms;
    private readonly Action<Key<BuildingKind>> _builds;
    private readonly Action _closes;
    private readonly Control _page = new() { Size = TreePlan.Page, MouseFilter = MouseFilterEnum.Ignore };
    private readonly Dictionary<Key<BuildingKind>, TreeSign> _signs = [];
    private Playing? _playing;
    private BuildView? _view;
    private readonly TreeFlag _flag;
    private TreeLines? _lines;
    private FlagView? _flagIs;
    private Key<BuildingKind>? _picked;
    private Carving? _carving;
    private TreePanel? _panel;

    /// <param name="builds">Goes to the fort with this sign in hand.</param>
    public BuildingTree(KitTools kit, FortStage stage, Action<Key<BuildingKind>> builds, Action closes)
    {
        (_kit, _stage, _rooms, _builds, _closes) = (kit, stage, new(kit.Tables), builds, closes);
        _flag = new(kit) { Position = TreePlan.Flag - TreeFlag.Whole / 2 };
        AddChild(_page);
        Resized += Place;
        VisibilityChanged += () => { if (IsVisibleInTree()) Open(); };
    }

    /// <summary>Where one came from. None: from the fort.</summary>
    public Action? Back { get; set; }

    /// <param name="picks">Which is picked as it opens. None: the one before.</param>
    public void Open(Key<BuildingKind>? picks, Action? back)
    {
        Back = back;
        if (picks is { } building) Pick(building);
        Visible = true;
    }

    /// <summary>It is closed: to where one came from, once.</summary>
    public void GoBack()
    {
        (Action? back, Back) = (Back, null);
        back?.Invoke();
    }

    /// <summary>What is told at the right.</summary>
    internal TreePanel? Panel => _panel;

    public void Play(Playing playing) => _playing = playing;

    /// <summary>What stayed the same isn't made anew. The rest is made in the pictures that follow, also while nobody sees it: so it opens at once.</summary>
    public void Show(BuildView view)
    {
        bool isFirst = _view is null;
        _view = view;
        if (isFirst) LayGround(view);
        _kit.Turns.Forget(this);
        foreach (SignView sign in view.Families.SelectMany(family => family.Signs).Where(sign => _signs.GetValueOrDefault(sign.Building)?.View != sign)) _kit.Turns.Take(this, () => Put(sign), IsVisibleInTree());
        if (IsVisibleInTree()) LayPanel();
        _lines!.Show(view);
    }

    public void Pick(Key<BuildingKind> building)
    {
        _picked = building;
        foreach ((Key<BuildingKind> one, TreeSign sign) in _signs) sign.IsPicked = one == building;
        _kit.Turns.Take(_page, () => { if (_picked == building) LayPanel(); });
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    /// <summary>What never changes: the painted ground, the flag's pole and the names of the families.</summary>
    private void LayGround(BuildView view)
    {
        _page.AddChild(new PictureBox(_kit, "tree/ground", fills: true) { Size = TreePlan.Page });
        _page.AddChild(_lines = new() { Size = TreePlan.Page });
        foreach (FamilyView family in view.Families)
        {
            Rect2 at = TreePlan.Names[family.Family];
            _page.AddChild(new Words(_kit, family.Name, TextSize.Family, Weight.Darkest) { Ink = Colours.Family((int)family.Family), GivesWay = true, Position = at.Position, Size = at.Size });
        }
        _page.AddChild(_flag);
    }

    private void Put(SignView sign)
    {
        if (_signs.Remove(sign.Building, out TreeSign? old)) old.QueueFree();
        TreeSign node = new(_kit, sign, () => Pick(sign.Building), () => GoInside(sign.Building)) { Position = TreePlan.At(sign.Building.Name) - TreeSign.Middle, IsPicked = sign.Building == _picked };
        _signs.Add(sign.Building, node);
        _page.AddChild(node);
    }

    private void Open()
    {
        if (_view is not { } view) return;
        if (_stage.View?.Flag is { } flag && flag != _flagIs)
        {
            _flag.Show(_flagIs = flag);
        }
        // First the one that can be built first.
        Pick(_picked ?? (view.Families.SelectMany(family => family.Signs).FirstOrDefault(sign => sign.State == SignState.CanBuild) ?? view.Families[0].Signs[0]).Building);
    }

    // From there one comes back to the tree, and from the tree to the fort.
    private void GoInside(Key<BuildingKind> building)
    {
        Back = null;
        _playing?.Inside(building);
    }

    private void LayPanel()
    {
        _panel?.QueueFree();
        _carving?.QueueFree();
        (_panel, _carving) = (null, null);
        if (_picked is not { } picked || _playing?.Game() is not { } game) return;
        TreeDetailsView about = game.TreeDetails(picked);
        SignView sign = about.Build.Sign;
        Key<BuildingKind>? first = sign.First is [var one, ..] ? one : null;
        string picture = _rooms.Of(picked, sign.Tier ?? 1, isBelow: false, _stage.View!.Season).Key;
        _panel = new(_kit, about, first is { } needed ? game.BuildingName(needed) : null, picture, new(() => { if (first is { } before) Pick(before); else _builds(picked); }, () => GoInside(picked), _closes, _playing.ShowsGood));
        _carving = new(_kit, CarvingOf.Building(picked.ToString(), sign.Tier), Strip, isMirrored: false);
        AddChild(_carving);
        AddChild(_panel);
        Place();
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float free = Size.X - PanelWide - Strip, scale = Math.Min(free / TreePlan.Page.X, Size.Y / TreePlan.Page.Y);
        (_page.Scale, _page.Position) = (new(scale, scale), ((new Vector2(free, Size.Y) - TreePlan.Page * scale) / 2).Round());
        if (_carving is not null) (_carving.Position, _carving.Size) = (new(free, 0), new(Strip, Size.Y));
        if (_panel is not null) (_panel.Position, _panel.Size) = (new(free + Strip, 0), new(PanelWide, Size.Y));
        QueueRedraw();
    }
}
