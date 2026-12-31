using Godot;
using Misfits.Core;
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
    private const float BoardWide = 212, BoardDown = 22, GoodsTop = 150, MenuTop = 62, LayerSide = 46, LayerStep = 54, MusicHigh = 46;
    private readonly KitTools _kit;
    private readonly FortStage _stage;
    private readonly RoomNames _names;
    private readonly TopBar _bar;
    private readonly SideMenu _menu;
    private readonly GoodsBar _goods;
    private readonly UnitTray _tray;
    private readonly WoodenBoard _endWeek;
    private readonly MusicName _music = new();
    private readonly List<RoundButton> _layers = [];

    /// <param name="goes">Where the player wants to go.</param>
    public FortPage(KitTools kit, Action<Goes> goes)
    {
        _kit = kit;
        _stage = new(kit);
        _names = new(_stage);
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
        }) _layers.Add(new(kit, icon, name, LayerSide, () => Switch(to, goes)) { IsOn = to == Goes.Rooms });
    }

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _stage, _names, _music, _tray, _goods, new Chains(this), _endWeek, _bar, _menu }.Concat(_layers)) AddChild(part);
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

    /// <summary>For pictures and tests: the camera on one place.</summary>
    internal FortStage Stage => _stage;

    // The plain view is the only one there is yet; pressed again it moves the camera.
    private void Switch(Goes to, Action<Goes> goes)
    {
        if (to == Goes.Rooms) _stage.ShowHome();
        else goes(to);
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float goodsLeft = Size.X - GoodsBar.Wide, trayTop = Size.Y - _tray.High;
        _stage.Covers = new(SideMenu.Wide, TopBar.High, GoodsBar.Wide, _tray.High - 34);
        Lie(_stage, new(Vector2.Zero, Size));
        Lie(_names, new(Vector2.Zero, Size));
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_menu, new(0, MenuTop, SideMenu.Wide, Size.Y - MenuTop - 10));
        Lie(_goods, new(goodsLeft, GoodsTop, GoodsBar.Wide, Size.Y - GoodsTop));
        Lie(_tray, new(SideMenu.Wide, 0, goodsLeft - SideMenu.Wide, Size.Y));
        Lie(_endWeek, new(goodsLeft + (GoodsBar.Wide - BoardWide) / 2, TopBar.High + BoardDown, BoardWide, _endWeek.CustomMinimumSize.Y));
        Lie(_music, new(goodsLeft - 520, trayTop - 12, 500, MusicHigh));
        for (int at = 0; at < _layers.Count; at++) _layers[at].Position = new(goodsLeft - 12 - (_layers.Count - at) * LayerStep, MenuTop);
    }

    private static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);

    /// <summary>The two short chains the board hangs from.</summary>
    private sealed partial class Chains : Control
    {
        private readonly FortPage _page;

        public Chains(FortPage page)
        {
            (_page, MouseFilter) = (page, MouseFilterEnum.Ignore);
            page._endWeek.Resized += QueueRedraw;
        }

        public override void _Draw()
        {
            Rect2 board = new(_page._endWeek.Position, _page._endWeek.Size);
            foreach (float across in new[] { .16f, .84f })
            {
                bool isSideways = false;
                for (float down = TopBar.High - 8; down < board.Position.Y + board.Size.Y * .25f; down += 10, isSideways = !isSideways)
                {
                    // Every second link is seen from its side.
                    DrawSetTransform(new(board.Position.X + board.Size.X * across, down), 0, new(isSideways ? .22f : .68f, 1));
                    DrawArc(Vector2.Zero, 8, 0, MathF.Tau, 24, Colours.Ink, 8, true);
                    DrawArc(Vector2.Zero, 8, 0, MathF.Tau, 24, Colours.Iron, 4, true);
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
