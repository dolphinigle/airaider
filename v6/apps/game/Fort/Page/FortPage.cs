using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Fort.Page.Held;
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
    private const float BoardWide = 218, BoardDown = 13, GoodsTop = 133, MenuTop = 62, LayerSide = 46, LayerStep = 54, MusicHigh = 46;
    private readonly KitTools _kit;
    private readonly FortStage _stage;
    private readonly RoomNames _names;
    private readonly JobsLayer _jobs;
    private readonly TopBar _bar;
    private readonly SideMenu _menu;
    private readonly GoodsBar _goods;
    private readonly UnitTray _tray;
    private readonly WoodenBoard _endWeek;
    private readonly MusicName _music = new();
    private readonly Dictionary<Goes, RoundButton> _layers = [];
    private readonly Action<Goes> _goes;
    private Goes _layer = Goes.Rooms;
    private Hand? _hand;

    /// <param name="goes">Where the player wants to go.</param>
    public FortPage(KitTools kit, Action<Goes> goes)
    {
        (_kit, _goes) = (kit, goes);
        _stage = new(kit);
        _names = new(_stage);
        _jobs = new(kit, _stage);
        _bar = new(kit, goes);
        _menu = new(kit, goes);
        _goods = new(kit, _ => goes(Goes.Goods));
        _tray = new(kit, _ => goes(Goes.People));
        _endWeek = new(kit, Line.Of("fort-page/end-week"), () => goes(Goes.EndWeek), BoardWide);
        foreach ((string icon, Line name, Goes to) in new[]
        {
            ("menus-and-layers/pretty-view", Line.Of("fort-page/layer/rooms"), Goes.Rooms), ("menus-and-layers/data-view", Line.Of("fort-page/layer/data"), Goes.DataView),
            ("menus-and-layers/jobs", Line.Of("fort-page/layer/jobs"), Goes.JobsLayer), ("menus-and-layers/toggles", Line.Of("fort-page/layer/toggles"), Goes.Toggles),
            ("menus-and-layers/decorate", Line.Of("fort-page/layer/decorate"), Goes.Decorate),
        }) _layers.Add(to, new(kit, icon, name, LayerSide, () => Switch(to)) { IsOn = to == _layer });
    }

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _stage, _names, _jobs, _music, _tray, _goods, _endWeek, new Chains(this), _bar, _menu }.Concat(_layers.Values)) AddChild(part);
        if (_hand is not null) AddChild(_hand);
        _tray.HeightChanged += Place;
        Resized += Place;
        Place();
    }

    protected override void Lay(FortPageView? before)
    {
        // What stayed the same isn't made anew.
        if (View.Bar != before?.Bar) _bar.Show(View.Bar);
        if (View.Menus != before?.Menus) _menu.Show(new(View.Menus));
        if (View.Goods != before?.Goods) _goods.Show(View.Goods);
        if (View.Jobs != before?.Jobs) _jobs.Show(View.Jobs);
        OneByOne(before);
    }

    // The fort and the cards are most of the work, so each gets a frame of its own; only the first time everything is there at once.
    private async void OneByOne(FortPageView? before)
    {
        FortPageView now = View;
        if (now.Fort != before?.Fort && await _stage.Show(now.Fort)) _names.Show(_kit, View.Fort.Rooms);
        if (now.People == before?.People) return;
        if (before is not null) await ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);
        // Always the newest: meanwhile there may be another one, which found nothing changed.
        if (IsInstanceValid(this)) _tray.Show(new(View.People));
    }

    /// <summary>The piece that begins, for its name on the page. Null: silence.</summary>
    public void Plays(MusicView? music) => _music.Show(music);

    /// <summary>From now on people can be picked up here and put down elsewhere.</summary>
    public void CanMove(Moving moving)
    {
        _hand = new(_kit, new FortMoves(_kit, this, _stage, _tray, _jobs, moving));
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
    internal Hand? Hand => _hand;
    internal UnitTray Tray => _tray;

    // Pressed again, the plain view moves the camera.
    internal void Switch(Goes to)
    {
        if (to == Goes.Rooms && _layer == Goes.Rooms) _stage.ShowHome();
        else if (to is Goes.Rooms or Goes.JobsLayer)
        {
            _layer = to == _layer ? Goes.Rooms : to;
            foreach ((Goes one, RoundButton button) in _layers) button.IsOn = one == _layer;
            ShowLayer();
        }
        else _goes(to);
    }

    private void ShowLayer()
    {
        _jobs.Visible = HoldsSomebody || _layer == Goes.JobsLayer;
        (_names.Visible, _stage.HasPeople) = (!_jobs.Visible, !_jobs.Visible);
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float goodsLeft = Size.X - GoodsBar.Wide, trayTop = Size.Y - _tray.High;
        _stage.Covers = new(SideMenu.Wide, TopBar.High, GoodsBar.Wide, _tray.High - 34);
        Lie(_stage, new(Vector2.Zero, Size));
        Lie(_names, new(Vector2.Zero, Size));
        Lie(_jobs, new(Vector2.Zero, Size));
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_menu, new(0, MenuTop, SideMenu.Wide, Size.Y - MenuTop - 10));
        Lie(_goods, new(goodsLeft, GoodsTop, GoodsBar.Wide, Size.Y - GoodsTop));
        Lie(_tray, new(SideMenu.Wide, 0, goodsLeft - SideMenu.Wide, Size.Y));
        Lie(_endWeek, new(goodsLeft + (GoodsBar.Wide - BoardWide) / 2, TopBar.High + BoardDown, BoardWide, _endWeek.CustomMinimumSize.Y));
        Lie(_music, new(goodsLeft - 520, trayTop - 12, 500, MusicHigh));
        foreach ((int at, RoundButton button) in _layers.Values.Index()) button.Position = new(goodsLeft - 12 - (_layers.Count - at) * LayerStep, MenuTop);
    }

    private static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);

    /// <summary>The two short chains the board hangs from.</summary>
    private sealed partial class Chains : Control
    {
        private const int Links = 4;
        private readonly FortPage _page;

        public Chains(FortPage page)
        {
            (_page, MouseFilter) = (page, MouseFilterEnum.Ignore);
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
                    DrawSetTransform(new(board.Position.X + board.Size.X * ring.X, Mathf.Lerp(from, to, (float)link / (Links - 1))), 0, new(link % 2 == 1 ? .3f : .72f, 1));
                    DrawArc(Vector2.Zero, 4.6f, 0, MathF.Tau, 24, Colours.Ink, 4.6f, true);
                    DrawArc(Vector2.Zero, 4.6f, 0, MathF.Tau, 24, Colours.Iron, 2.2f, true);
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
