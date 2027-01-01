using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Stock;
using Misfits.Game.Fort.Page.Aside;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Fort.Page.Data;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.Toggles;
using Misfits.Game.Fort.Page.Tree;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Fort.Page;

/// <summary>
/// The company's home (concept-art.md, "The fort screen"): the painted fort over the whole screen, and over it the paper bar, the menus, the goods, the people
/// and the board that ends the week. It shows its view and says where the player wants to go; it knows no rule.
/// </summary>
public sealed partial class FortPage : Screen<FortPageView>
{
    private const float BoardWide = 218, BoardDown = 13, GoodsTop = 133, PanelWide = 456, PanelDown = 6, MenuTop = 62, LayerSide = 46, LayerStep = 54, MusicHigh = 46;
    private readonly KitTools _kit;
    private readonly FortStage _stage;
    private readonly RoomNames _names;
    private readonly JobsLayer _jobs;
    private readonly TogglesLayer _toggles;
    private readonly DataLayer _data;
    private readonly ToggleGoods _toggleGoods;
    private readonly RoomPictures _rooms;
    private SidePanel? _panel;
    private Playing? _playing;
    private readonly BuildLayer _build;
    private readonly BuildingTree _tree;
    private readonly TopBar _bar;
    private readonly SideMenu _menu;
    private readonly GoodsBar _goods;
    private readonly UnitTray _tray;
    private readonly WoodenBoard _endWeek;
    private readonly WordButton _allJobs;
    private readonly MusicName _music = new();
    private readonly Dictionary<Goes, RoundButton> _layers = [];
    private readonly Action<Goes> _goes;
    private Goes _layer = Goes.Rooms;
    private Key<BuildingKind>? _picked;
    private Hand? _hand;

    /// <param name="goes">Where the player wants to go.</param>
    public FortPage(KitTools kit, Action<Goes> goes)
    {
        (_kit, _goes) = (kit, goes);
        _stage = new(kit);
        _names = new(_stage);
        (_jobs, _toggles, _data, _rooms) = (new(kit, _stage), new(kit, _stage), new(kit, _stage), new(kit.Tables));
        _toggleGoods = new(kit, Light);
        _build = new(kit, _stage, to => { if (to == Goes.BuildingTree) ShowTree(); else goes(to); });
        _tree = new(kit, _stage, BuildFromTree, CloseTree) { Visible = false };
        _stage.IsPressable = at => _layer == Goes.Build ? _build.CanPress(at) : _stage.RoomAt(at)?.Room.Building is not null;
        _stage.Pressed += Press;
        _build.PictureOf = building => PictureOf(_playing!.Game()!, building);
        _build.NeedsRoom += Place;
        _build.Built += building => Built?.Invoke(building);
        _bar = new(kit, goes);
        _menu = new(kit, to => { if (to == Goes.Build) Switch(to); else goes(to); });
        _goods = new(kit, good => _playing?.ShowsGood(good));
        _tray = new(kit, _ => goes(Goes.People));
        _endWeek = new(kit, Line.Of("fort-page/end-week"), () => goes(Goes.EndWeek), BoardWide);
        _allJobs = new(kit, Line.Of("fort-page/jobs/all"), () => goes(Goes.Jobs), size: ButtonSize.Small, icon: "menus-and-layers/jobs") { Visible = false };
        foreach ((string icon, Line name, Goes to) in new[]
        {
            ("menus-and-layers/pretty-view", Line.Of("fort-page/layer/rooms"), Goes.Rooms), ("menus-and-layers/data-view", Line.Of("fort-page/layer/data"), Goes.DataView),
            ("menus-and-layers/jobs", Line.Of("fort-page/layer/jobs"), Goes.JobsLayer), ("menus-and-layers/toggles", Line.Of("fort-page/layer/toggles"), Goes.Toggles),
            ("menus-and-layers/decorate", Line.Of("fort-page/layer/decorate"), Goes.Decorate),
        }) _layers.Add(to, new(kit, icon, name, LayerSide, () => Switch(to)) { IsOn = to == _layer });
    }

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _stage, _names, _jobs, _toggles, _data, _build, _music, _tray, _allJobs, _goods, _toggleGoods, _endWeek, new Chains(this), _menu }.Concat(_layers.Values).Concat([_tree, _bar])) AddChild(part);
        if (_hand is not null) AddChild(_hand);
        _tray.HeightChanged += Place;
        Resized += Place;
        Place();
    }

    protected override void Lay(FortPageView? before)
    {
        // What stayed the same isn't made anew. Only the first time everything is there at once; later each part gets a picture of its own.
        if (View.Bar != before?.Bar) _bar.Show(View.Bar);
        if (View.Menus != before?.Menus) _menu.Show(new(View.Menus));
        if (View.Goods != before?.Goods) Part(() => _goods.Show(View.Goods));
        if (View.Jobs != before?.Jobs) _jobs.Show(View.Jobs);
        if (View.Toggles != before?.Toggles) Part(() =>
        {
            _toggles.Show(View.Toggles.Buildings);
            _toggleGoods.Show(View.Toggles.Goods);
        });
        if (View.Data != before?.Data) _data.Show(View.Data);
        Part(LayPanel);
        if (View.Build != before?.Build || View.Fort != before?.Fort)
        {
            _build.Show(View.Build);
            _tree.Show(View.Build);
        }
        OneByOne(before);

        void Part(Action lays)
        {
            if (before is null) lays();
            else _kit.Turns.Take(this, lays);
        }
    }

    // The fort and the cards are most of the work, so each gets a frame of its own; only the first time everything is there at once.
    private async void OneByOne(FortPageView? before)
    {
        FortPageView now = View;
        if (now.Fort != before?.Fort)
        {
            // What was just built is seen coming first.
            await _build.Came;
            if (!IsInstanceValid(this)) return;
            if (await _stage.Show(View.Fort))
            {
                _build.Stands();
                _kit.Turns.Take(_names, () => _names.Show(_kit, View.Fort.Rooms));
            }
        }
        if (now.People == before?.People) return;
        if (before is not null) await ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);
        // Always the newest: meanwhile there may be another one, which found nothing changed.
        if (IsInstanceValid(this)) _tray.Show(new(View.People));
    }

    /// <summary>The piece that begins, for its name on the page. Null: silence.</summary>
    public void Plays(MusicView? music) => _music.Show(music);

    /// <summary>From now on people can be picked up here and put down elsewhere.</summary>
    public void CanPlay(Playing playing)
    {
        _playing = playing;
        _build.Play(playing);
        _tree.Play(playing);
        _hand = new(_kit, new FortMoves(_kit, this, _stage, _tray, _jobs, playing));
        if (IsNodeReady()) AddChild(_hand);
    }

    /// <summary>Somebody is in the player's hand: the Jobs layer is there until they are let go (point 921).</summary>
    internal bool HoldsSomebody { get; set { field = value; ShowLayer(); } }

    internal void GoTo(Goes where) => _goes(where);

    /// <summary>What nothing of the page covers: there is the fort, and what is said over it.</summary>
    internal Rect2 FreeForFort => new(_stage.Covers.X, _stage.Covers.Y, Size.X - _stage.Covers.X - _stage.Covers.Z, Size.Y - _stage.Covers.Y - _stage.Covers.W);
    internal Rect2 FreeForWords => new Rect2(SideMenu.Wide, TopBar.High, Size.X - SideMenu.Wide, Size.Y - TopBar.High).Grow(-8);

    /// <summary>For pictures and tests: the camera on one place, and whoever is held.</summary>
    internal FortStage Stage => _stage;
    internal JobsLayer Jobs => _jobs;
    internal DataLayer Data => _data;
    internal BuildLayer Build => _build;

    /// <summary>The first room of a building stands.</summary>
    public event Action<Key<BuildingKind>>? Built;

    internal BuildingTree Tree => _tree;
    internal Hand? Hand => _hand;
    internal UnitTray Tray => _tray;

    // Pressed again, the plain view moves the camera.
    internal void Switch(Goes to)
    {
        if (to == Goes.Rooms && _layer == Goes.Rooms) _stage.ShowHome();
        else if (to is Goes.Rooms or Goes.JobsLayer or Goes.Toggles or Goes.DataView or Goes.Build)
        {
            Pick(null);
            _toggles.Lit = _toggleGoods.Lit = null;
            _layer = to == _layer ? Goes.Rooms : to;
            foreach ((Goes one, RoundButton button) in _layers) button.IsOn = one == _layer;
            ShowLayer();
            if (_layer != Goes.Rooms) _stage.ComeNearer();
        }
        else _goes(to);
    }

    /// <summary>Escape: first what was pressed or is in hand goes back, then the layer closes.</summary>
    /// <returns>Whether there was something to go back from.</returns>
    public bool StepBack()
    {
        if (_tree.Visible)
        {
            CloseTree();
            return true;
        }
        if (_picked is not null)
        {
            Pick(null);
            return true;
        }
        if (_layer == Goes.Build && _build.PutBack()) return true;
        if (_layer == Goes.Rooms) return false;
        Switch(_layer);
        return true;
    }

    internal void ShowTree(Key<BuildingKind>? picks = null, Action? back = null)
    {
        _tree.Open(picks, back);
        _kit.Sound("open");
    }

    private void CloseTree()
    {
        _tree.Visible = false;
        _kit.Sound("close");
        _tree.GoBack();
    }

    // The sign is in hand over the fort, where the green places are.
    private void BuildFromTree(Key<BuildingKind> building)
    {
        _tree.Back = null;
        CloseTree();
        if (_layer != Goes.Build) Switch(Goes.Build);
        _build.Take(building);
    }

    private void ShowLayer()
    {
        bool builds = _layer == Goes.Build;
        // Whoever is held, the Jobs layer says what each room thinks of them, over whatever layer there was.
        (_jobs.Visible, _toggles.Visible, _data.Visible) = (HoldsSomebody || _layer == Goes.JobsLayer, !HoldsSomebody && _layer == Goes.Toggles, !HoldsSomebody && _layer == Goes.DataView);
        bool isPlain = !HoldsSomebody && _layer == Goes.Rooms;
        (_names.Visible, _stage.HasPeople, _stage.IsBare) = (isPlain, isPlain, builds);
        (_goods.Visible, _toggleGoods.Visible) = (!builds && _layer != Goes.Toggles && _panel is null, _layer == Goes.Toggles && _panel is null);
        _allJobs.Visible = _layer == Goes.JobsLayer;
        (_tray.Visible, _music.Visible, _menu.Lit) = (!builds, !builds, builds ? Goes.Build : null);
        PlaceMusic();
        if (builds == _build.Visible) return;
        if (builds) _build.Begin();
        else _build.End();
        Place();
    }

    /// <summary>A press on the fort: in the Toggles layer on a toggle; in the layers with a panel it picks the room; else it goes into the building (4137).</summary>
    private void Press(Vector2 at)
    {
        if (_layer is Goes.Rooms or Goes.DataView && _stage.RoomAt(at)?.Room.Building is { } inside)
        {
            _kit.Sound("click");
            _playing?.Inside(inside);
        }
        if (_layer is not (Goes.JobsLayer or Goes.Toggles)) return;
        if (_layer == Goes.Toggles && _toggles.DoesAt(at) is { } does)
        {
            _kit.Sound("toggle");
            _playing?.Does(does);
            return;
        }
        Key<BuildingKind>? building = _stage.RoomAt(at)?.Room.Building;
        if (building is { } one && (_layer == Goes.JobsLayer ? View.Jobs.All(plate => plate.Building != one) : View.Toggles.Buildings.All(plate => plate.Building != one))) building = null;
        if (building is null && _picked is null) return;
        _kit.Sound("click");
        Pick(building == _picked ? null : building);
    }

    /// <summary>The room that is told about at the side. Null: none.</summary>
    internal void Pick(Key<BuildingKind>? building)
    {
        if (_picked == building) return;
        _picked = _jobs.Picked = _toggles.Picked = building;
        _kit.Turns.Take(this, () =>
        {
            LayPanel();
            ShowLayer();
            Place();
        });
    }

    private void LayPanel()
    {
        _panel?.QueueFree();
        _panel = null;
        if (_picked is null || _layer != Goes.JobsLayer) _tray.Only = null;
        if (_picked is not { } picked || _playing?.Game() is not { } game) return;
        string picture = PictureOf(game, picked);
        if (_layer == Goes.JobsLayer && View.Jobs.FirstOrDefault(plate => plate.Building == picked) is { } jobs)
        {
            _panel = new JobsPanel(_kit, jobs, View.Goods.Makers.FirstOrDefault(maker => maker.Building == picked), picture, game.WorkSum(picked), () => Pick(null), _playing.Inside);
            _kit.Turns.Take(this, () => { if (_picked == picked && _layer == Goes.JobsLayer) _tray.Only = game.WhoCouldWork(picked); });
        }
        else if (_layer == Goes.Toggles && View.Toggles.Buildings.FirstOrDefault(plate => plate.Building == picked) is { } toggles)
            _panel = new TogglesPanel(_kit, toggles, View.Toggles.Goods, picture, game.WorkSum(picked), does => _playing.Does(does), () => Pick(null), _playing.Inside);
        if (_panel is null) return;
        AddChild(_panel);
        MoveChild(_panel, _toggleGoods.GetIndex() + 1);
        Place();
    }

    private string PictureOf(Reading game, Key<BuildingKind> building) => _rooms.Of(building, game.Standing(building)?.Tier ?? 1, isBelow: game.RoomsOf(building) is [{ Floor: < 0 }, ..], _stage.View!.Season).Key;

    private void Light(Key<Good> good) => _toggles.Lit = _toggleGoods.Lit = _toggles.Lit == good ? null : good;

    private void Place()
    {
        if (Size.X <= 0) return;
        float goodsLeft = Size.X - GoodsBar.Wide, trayTop = Size.Y - _tray.High;
        bool builds = _layer == Goes.Build;
        _stage.Covers = new(SideMenu.Wide, TopBar.High, Math.Max(GoodsBar.Wide, _build.CoversRight), builds ? BuildLayer.ShelfHigh : _tray.High - 34);
        _build.PanelTop = GoodsTop + 6;
        Lie(_stage, new(Vector2.Zero, Size));
        Lie(_names, new(Vector2.Zero, Size));
        Lie(_jobs, new(Vector2.Zero, Size));
        Lie(_toggles, new(Vector2.Zero, Size));
        Lie(_data, new(Vector2.Zero, Size));
        Lie(_build, new(Vector2.Zero, Size));
        Lie(_toggleGoods, new(goodsLeft - 3 * GoodsBar.Wide, GoodsTop, 4 * GoodsBar.Wide, Size.Y - GoodsTop));
        _data.ButtonsAt = new((SideMenu.Wide + goodsLeft) / 2, TopBar.High + 14);
        if (_panel is not null) Lie(_panel, new(Size.X - PanelWide - 8, GoodsTop + PanelDown, PanelWide, Size.Y - GoodsTop - PanelDown - 8));
        Lie(_tree, new(0, TopBar.High, Size.X, Size.Y - TopBar.High));
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_menu, new(0, MenuTop, SideMenu.Wide, Size.Y - MenuTop - 10));
        Lie(_goods, new(goodsLeft, GoodsTop, GoodsBar.Wide, Size.Y - GoodsTop));
        Lie(_tray, new(SideMenu.Wide, 0, goodsLeft - SideMenu.Wide, Size.Y));
        Lie(_allJobs, new(goodsLeft - _allJobs.CustomMinimumSize.X - 16, trayTop - 8, _allJobs.CustomMinimumSize.X, _allJobs.CustomMinimumSize.Y));
        Lie(_endWeek, new(goodsLeft + (GoodsBar.Wide - BoardWide) / 2, TopBar.High + BoardDown, BoardWide, _endWeek.CustomMinimumSize.Y));
        PlaceMusic();
        foreach ((int at, RoundButton button) in _layers.Values.Index()) button.Position = new(goodsLeft - 12 - (_layers.Count - at) * LayerStep, MenuTop);
    }

    // Where the button to all jobs is, it makes room for that.
    private void PlaceMusic() => Lie(_music, new(Size.X - GoodsBar.Wide - 520 - (_allJobs.Visible ? _allJobs.CustomMinimumSize.X + 12 : 0), Size.Y - _tray.High - 12, 500, MusicHigh));

    private static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);

    /// <summary>The two short chains the board hangs from.</summary>
    private sealed partial class Chains : Control
    {
        private const int Links = 4;
        private const float LinkHigh = 15;
        private readonly FortPage _page;

        public Chains(FortPage page)
        {
            (_page, MouseFilter, TextureFilter) = (page, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
            page._endWeek.Resized += QueueRedraw;
        }

        public override void _Draw()
        {
            Rect2 board = new(_page._endWeek.Position, _page._endWeek.Size);
            foreach (Vector2 ring in new[] { WoodenBoard.LeftRing, WoodenBoard.RightRing })
            {
                float from = TopBar.High - 1, to = board.Position.Y + board.Size.Y * ring.Y;
                for (int link = 0; link < Links; link++)
                {
                    // Every second link is seen from its side. The last one goes through the ring.
                    Texture2D drawn = Printed.Of(link % 2 == 1 ? "link-side" : "link-front");
                    Vector2 size = drawn.GetSize() * LinkHigh / drawn.GetHeight();
                    DrawTextureRect(drawn, new(new Vector2(board.Position.X + board.Size.X * ring.X, Mathf.Lerp(from, to, (float)link / (Links - 1))) - size / 2, size), false);
                }
            }
        }
    }

    /// <summary>What music is playing, above the cards at the right end: white with a dark edge, no box (point 4152).</summary>
    private sealed partial class MusicName : Control
    {
        private const int Edge = 6;
        private string _title = "", _artist = "";

        public MusicName() => MouseFilter = MouseFilterEnum.Ignore;

        public void Show(MusicView? music)
        {
            (_title, _artist) = (music?.Title ?? "", music?.Artist ?? "");
            QueueRedraw();
        }

        public override void _Draw()
        {
            Write(_title, Weight.Bold, TextSize.Plain, 20);
            Write(_artist, Weight.Plain, TextSize.Small, 42);
        }

        private void Write(string text, Weight weight, TextSize size, float down)
        {
            Font font = Type.Of(weight);
            DrawStringOutline(font, new(0, down), text, HorizontalAlignment.Right, Size.X, (int)size, Edge, Colours.Ink);
            DrawString(font, new(0, down), text, HorizontalAlignment.Right, Size.X, (int)size, Colours.Card);
        }
    }
}

/// <summary>The piece of music one hears.</summary>
public sealed record MusicView(string Title, string Artist);
