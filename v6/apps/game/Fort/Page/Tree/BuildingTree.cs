using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>
/// All buildings on one sheet of paper under the top bar, from the company's flag outwards (concept-art.md): in full colour what stands, brown what can be
/// built, grey with a padlock what waits for another. The picked one tells about itself at the right.
/// </summary>
internal sealed partial class BuildingTree : Control
{
    private const float PanelWide = 414, Strip = 48;
    private readonly KitTools _kit;
    private readonly FortStage _stage;
    private readonly RoomPictures _rooms;
    private readonly Action<Key<BuildingKind>> _builds;
    private readonly Action _closes;
    private readonly Action<Goes> _goes;
    private readonly Control _page = new() { Size = TreePlan.Page, MouseFilter = MouseFilterEnum.Ignore };
    private readonly Dictionary<Key<BuildingKind>, TreeSign> _signs = [];
    private Playing? _playing;
    private BuildView? _view;
    private bool _isStale;
    private Key<BuildingKind>? _picked;
    private Carving? _carving;
    private BuildPanel? _panel;

    /// <param name="builds">Goes to the fort with this sign in hand.</param>
    public BuildingTree(KitTools kit, FortStage stage, Action<Key<BuildingKind>> builds, Action closes, Action<Goes> goes)
    {
        (_kit, _stage, _rooms, _builds, _closes, _goes) = (kit, stage, new(kit.Tables), builds, closes, goes);
        AddChild(_page);
        Resized += Place;
        VisibilityChanged += () => { if (IsVisibleInTree() && _isStale) Lay(); };
    }

    public void Play(Playing playing) => _playing = playing;

    public void Show(BuildView view)
    {
        (_view, _isStale) = (view, true);
        if (IsVisibleInTree()) Lay();
    }

    public void Pick(Key<BuildingKind> building)
    {
        _picked = building;
        foreach ((Key<BuildingKind> one, TreeSign sign) in _signs) sign.IsPicked = one == building;
        LayPanel();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawSetTransform(_page.Position, 0, _page.Scale);
        foreach (TreeLine line in TreePlan.Lines) Line(line);
        DrawSetTransform(Vector2.Zero);
    }

    private void Lay()
    {
        if (_view is not { } view) return;
        _isStale = false;
        foreach (Node old in _page.GetChildren()) old.QueueFree();
        _signs.Clear();
        if (_stage.View is { } fort) _page.AddChild(new TreeFlag(_kit, fort.Flag) { Position = TreePlan.Flag });
        foreach ((string woodcut, Rect2 where) in TreePlan.Woodcuts) _page.AddChild(new Woodcut(woodcut) { Position = where.Position, Size = where.Size });
        foreach (FamilyView family in view.Families)
        {
            _page.AddChild(new FamilyName(_kit, family) { Position = TreePlan.Names[family.Family] });
            foreach (SignView sign in family.Signs)
            {
                TreeSign node = new(_kit, sign, () => Pick(sign.Building)) { Position = TreePlan.At(sign.Building.Name) - TreeSign.Middle };
                _signs.Add(sign.Building, node);
                _page.AddChild(node);
            }
        }
        // First the one that can be built first.
        Pick(_picked ?? (view.Families.SelectMany(family => family.Signs).FirstOrDefault(sign => sign.State == SignState.CanBuild) ?? view.Families[0].Signs[0]).Building);
        QueueRedraw();
    }

    private void LayPanel()
    {
        _panel?.QueueFree();
        _carving?.QueueFree();
        (_panel, _carving) = (null, null);
        if (_picked is not { } picked || _playing?.Game() is not { } game) return;
        BuildingToBuildView about = game.ToBuild(picked);
        Key<BuildingKind>? first = about.Sign.First is [var one, ..] ? one : null;
        string picture = _rooms.Of(picked, about.Sign.Tier ?? 1, isBelow: false, _stage.View!.Season).Key;
        _panel = new(_kit, about, first is { } needed ? game.BuildingName(needed) : null, picture, onPressedPlace: true, () =>
        {
            if (first is { } before) Pick(before);
            else if (about.Sign.State == SignState.CanBuild) _builds(picked);
            else _goes(Goes.Inside);
        }, _closes, isOnPaper: true);
        _carving = new(_kit, new(BuiltBox.CarvingFor(picked.Name), (about.Sign.Tier ?? 1) - 1, 6), Strip, isMirrored: false);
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

    // One shared rail, and from it a stub to each building.
    private void Line(TreeLine line)
    {
        if (_view is null) return;
        Color colour = Colours.Family((int)_view.Families.First(family => family.Signs.Any(sign => sign.Building.Name == line.To[0])).Family);
        (Vector2 At, bool IsOpen)[] to = [.. line.To.Select(name => (TreePlan.At(name), _view.Sign(new(name)).State != SignState.Locked))];
        Vector2[] from = line.From is { } point ? [point] : [.. line.Before.Select(TreePlan.At)];
        bool any = to.Any(one => one.IsOpen);
        if (line.RailDown is null && line.RailAcross is null)
        {
            foreach ((Vector2 at, bool isOpen) in to) Stroke(from[0], at, colour, isOpen);
            return;
        }
        bool isUpright = line.RailDown is not null;
        float rail = isUpright ? TreePlan.Across(line.RailDown!.Value) : TreePlan.Down(line.RailAcross!.Value);
        foreach ((Vector2 at, bool isOpen) in to) Stroke(OnRail(at), at, colour, isOpen);
        foreach (Vector2 at in from) Stroke(at, OnRail(at), colour, any);
        float[] along = [.. from.Concat(to.Select(one => one.At)).Select(at => isUpright ? at.Y : at.X)];
        Stroke(isUpright ? new(rail, along.Min()) : new(along.Min(), rail), isUpright ? new(rail, along.Max()) : new(along.Max(), rail), colour, any);

        Vector2 OnRail(Vector2 at) => isUpright ? new(rail, at.Y) : new(at.X, rail);
    }

    private void Stroke(Vector2 from, Vector2 to, Color colour, bool isOpen)
    {
        const float Thick = 5, Dash = 9;
        if (isOpen)
        {
            Vector2 cap = (to - from).Normalized() * Thick / 2;
            DrawLine(from - cap, to + cap, colour, Thick);
        }
        else DrawDashedLine(from, to, colour with { A = .7f }, Thick, Dash);
    }
}
