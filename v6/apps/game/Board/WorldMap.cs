using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>The world under the board: where the fort stands, and each quest with a line to its place (docs/design/world-map.md). Nothing on it moves but a squad that has just been sent.</summary>
internal sealed partial class WorldMap : Control
{
    // The grid the map's table lies on.
    private const float GridWide = 1600, Tag = 54, Edge = 16;
    private readonly KitTools _kit;
    private readonly Overlay _over = new();
    private QuestBoardView? _view;
    private MapMarch? _march;

    public WorldMap(KitTools kit)
    {
        (_kit, ClipContents, MouseFilter) = (kit, true, MouseFilterEnum.Ignore);
        PictureBox map = new(kit, "map/world", fills: true);
        AddChild(map);
        AddChild(_over);
        Resized += () =>
        {
            map.Size = Size;
            _over.Size = Size;
            Place();
        };
    }

    public void Show(QuestBoardView view)
    {
        if (view.Equals(_view)) return;
        _view = view;
        // Whoever is called back is on no road any more.
        _march?.QueueFree();
        _march = null;
        Place();
    }

    /// <summary>The squad walks from the fort to there.</summary>
    /// <param name="squad">From the front.</param>
    public void March(IEnumerable<Key<Look>> squad, MapPoint to, float sharpness)
    {
        if (_view?.Home is not { } home || Size.X <= 0) return;
        float scale = Size.X / GridWide;
        AddChild(_march = new(_kit, squad, new Vector2(home.X, home.Y) * scale, new Vector2(to.X, to.Y) * scale, Size, sharpness));
        _march.TreeExited += () => _march = null;
    }

    private void Place()
    {
        if (_view is not { } view || Size.X <= 0) return;
        foreach (Node old in _over.GetChildren()) old.QueueFree();
        float scale = Size.X / GridWide;
        _over.Lines.Clear();
        _over.Home = view.Home is { } home ? new Vector2(home.X, home.Y) * scale : null;

        // The tags stand along the two sides, each on the side its place is on, from above to below as the places do.
        (QuestNotice Notice, Vector2 At)[] all = [.. view.Notices.Where(notice => notice.Point is not null).Select(notice => (notice, new Vector2(notice.Point!.X, notice.Point.Y) * scale)).OrderBy(one => one.Item2.X)];
        int left = (all.Length + 1) / 2;
        Column(all[..left], Edge);
        Column(all[left..], Size.X - Edge - Tag);
        _over.QueueRedraw();

        void Column((QuestNotice Notice, Vector2 At)[] side, float x)
        {
            float each = Size.Y / Math.Max(1, side.Length);
            foreach ((int number, (QuestNotice notice, Vector2 at)) in side.OrderBy(one => one.At.Y).Index())
            {
                Color colour = Colours.Rarity(Math.Min(5, notice.Skulls + 1));
                Vector2 middle = new(x + Tag / 2, each * (number + .5f));
                Ornament tag = new(_kit, "map-tag") { Dye = colour.Lightened(.25f), Position = middle - new Vector2(Tag, Tag) / 2, Size = new(Tag, Tag) };
                tag.AddChild(Icon.OfPicture(_kit, "types/" + notice.Enemy.Kind, notice.Called, new(new Vector2(9, 9), new Vector2(Tag - 18, Tag - 18))));
                _over.AddChild(tag);
                _over.Lines.Add((middle, at, colour, view.Planned == notice.Id));
            }
        }
    }

    private sealed partial class Overlay : Control
    {
        public List<(Vector2 Tag, Vector2 At, Color Colour, bool IsPicked)> Lines { get; } = [];
        public Vector2? Home { private get; set; }

        public override void _Ready() => MouseFilter = MouseFilterEnum.Ignore;

        public override void _Draw()
        {
            foreach ((Vector2 tag, Vector2 at, Color colour, bool isPicked) in Lines)
            {
                DrawLine(tag, at, Colours.Ink, 5, true);
                DrawLine(tag, at, colour.Lightened(.35f), 2.6f, true);
                if (isPicked && Home is { } from) Route(from, at);
                DrawCircle(at, 8, Colours.Ink, antialiased: true);
                DrawCircle(at, 6, colour.Lightened(.35f), antialiased: true);
            }
            if (Home is not { } home) return;
            DrawCircle(home, 26, Colours.Picked with { A = .3f }, antialiased: true);
            DrawCircle(home, 17, Colours.Picked with { A = .5f }, antialiased: true);
            DrawCircle(home, 9, Colours.Ink, antialiased: true);
            DrawCircle(home, 7, Colours.Card, antialiased: true);
        }

        // Where the squad will walk.
        private void Route(Vector2 from, Vector2 to)
        {
            int steps = Math.Max(2, (int)(from.DistanceTo(to) / 12));
            for (int step = 1; step < steps; step++)
            {
                Vector2 dot = from.Lerp(to, (float)step / steps);
                DrawCircle(dot, 4.4f, Colours.Ink, antialiased: true);
                DrawCircle(dot, 3.2f, Colours.Picked, antialiased: true);
            }
        }
    }
}
