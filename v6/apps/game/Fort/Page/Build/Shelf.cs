using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>The signs of all buildings along the bottom, one family at a time; the one meant to be built first is the leftmost (point 2795).</summary>
internal sealed partial class Shelf : Control
{
    public const float High = 262;
    private const float TabHigh = 54, Foot = 10, BetweenTabs = 10, Edge = 10, WidestSign = 200, TreeWide = 268;
    private readonly KitTools _kit;
    private readonly Action<Key<BuildingKind>> _picks;
    private readonly Control _signs = new() { MouseFilter = MouseFilterEnum.Ignore }, _tabs = new() { MouseFilter = MouseFilterEnum.Ignore }, _openTab = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Board _board = new();
    private readonly DarkButton _tree;
    private Seq<FamilyView> _families = [];
    private EmptyPlaceView? _place;
    private Key<BuildingKind>? _picked;

    public Shelf(KitTools kit, Action<Key<BuildingKind>> picks, Action showsTree)
    {
        (_kit, _picks, MouseFilter) = (kit, picks, MouseFilterEnum.Ignore);
        // The board lies over the feet of the tabs, and the open one over the board's edge: it is one piece with it.
        foreach (Control part in new[] { _tabs, _board, _openTab, _signs }) AddChild(part);
        AddChild(_tree = new(kit, Line.Of("fort-page/build/tree"), showsTree, icon: "menus-and-layers/build") { IsLit = true });
        Resized += Place;
    }

    public BuildFamily Open { get; private set; } = BuildFamily.Industry;

    /// <param name="place">The pressed place: what can't stand there says so.</param>
    public void Show(Seq<FamilyView> families, Key<BuildingKind>? picked, EmptyPlaceView? place)
    {
        if (_families == families && _picked == picked && _place == place) return;
        (_families, _picked, _place) = (families, picked, place);
        Fill();
    }

    public void GoTo(BuildFamily family)
    {
        if (Open == family) return;
        Open = family;
        // It may be told where to open before it has been shown anything.
        if (_families.Count > 0) Fill();
    }

    /// <summary>The family whose signs are seen: the one asked for, or as long as that isn't here yet, the first. None: nothing can be built at all.</summary>
    private FamilyView? Seen => _families.FirstOrDefault(family => family.IsOnShelf && family.Family == Open) ?? _families.FirstOrDefault(family => family.IsOnShelf);

    private void Fill()
    {
        foreach (Node old in _tabs.GetChildren().Concat(_openTab.GetChildren()).Concat(_signs.GetChildren())) old.QueueFree();
        FamilyView? seen = Seen;
        foreach (FamilyView family in _families.Where(family => family.IsOnShelf)) (family == seen ? _openTab : _tabs).AddChild(new FamilyTab(_kit, family, () => GoTo(family.Family)) { IsOpen = family == seen });
        foreach (SignView sign in seen?.OnShelf ?? [])
        {
            Line? whyNot = _place?.WhyNot.FirstOrDefault(no => no.Building == sign.Building).Why;
            _signs.AddChild(new ShelfSign(_kit, sign, () => _picks(sign.Building)) { IsPicked = sign.Building == _picked, WhyNotThere = whyNot, Fits = _place is not null && whyNot is null && sign.State == SignState.CanBuild });
        }
        Place();
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float left = 0;
        foreach (FamilyTab tab in _tabs.GetChildren().Concat(_openTab.GetChildren()).OfType<FamilyTab>().Where(tab => !tab.IsQueuedForDeletion()).OrderBy(tab => tab.Family))
        {
            (tab.Position, tab.Size) = (new(left, 0), new(tab.CustomMinimumSize.X, TabHigh + Foot));
            left += tab.Size.X + BetweenTabs;
        }
        (_board.Position, _board.Size) = (new(0, TabHigh), new(Size.X, Size.Y - TabHigh));
        ShelfSign[] signs = [.. _signs.GetChildren().OfType<ShelfSign>().Where(sign => !sign.IsQueuedForDeletion())];
        float wide = Math.Min(WidestSign, (Size.X - 2 * Edge) / Math.Max(1, signs.Length));
        for (int at = 0; at < signs.Length; at++) (signs[at].Position, signs[at].Size) = (new(Edge + at * wide, TabHigh + 7), new(wide - 4, Size.Y - TabHigh - 14));
        (_tree.Position, _tree.Size) = (new(Size.X - TreeWide, -6), new(TreeWide, 50));
    }

    private sealed partial class Board : Control
    {
        public Board() => MouseFilter = MouseFilterEnum.Ignore;
        public override void _Draw() => Plates.Draw(this, new(Vector2.Zero, Size), isLit: false);
    }
}

/// <summary>One family, with how many of its buildings can be built now.</summary>
internal sealed partial class FamilyTab : Pressable
{
    private const float High = 54, Picture = 38, Badge = 27, Side = 16, Between = 8;
    private readonly Words _name;
    private readonly Words? _count;
    private readonly Vector2 _badge;

    public FamilyTab(KitTools kit, FamilyView family, Action opens) : base(kit, opens)
    {
        Family = family.Family;
        string name = kit.Book.Say(family.Name);
        float wide = MathF.Ceiling(Words.WidthOf(name, TextSize.Plain, Weight.Bold)), all = Side;
        AddChild(new Icon(kit, IconOf(family.Family), null) { CustomMinimumSize = Vector2.Zero, Position = new(all, (High - Picture) / 2 + 1), Size = new(Picture, Picture) });
        all += Picture + Between;
        AddChild(_name = new(name, TextSize.Plain, Weight.Bold) { Ink = Colours.OnDark, Position = new(all, 1), Size = new(wide, High) });
        all += wide;
        if (family.CanBuild > 0)
        {
            _badge = new(all + Between + Badge / 2, High / 2 + 1);
            AddChild(_count = new($"{family.CanBuild}", TextSize.Small, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center, Position = _badge - new Vector2(Badge, Badge) / 2, Size = new(Badge, Badge) });
            all += Between + Badge;
        }
        CustomMinimumSize = new(all + Side, High);
    }

    public BuildFamily Family { get; }
    public bool IsOpen { get; init { field = value; _name?.Ink = value ? Colours.Ink : Colours.OnDark; } }
    protected override string PressSound => "toggle";

    public override void _Draw()
    {
        Drawn.Of("tab").Print(this, new(Vector2.Zero, Size), new(IsOpen ? Colours.Card : State == PressState.Under ? Colours.Plate.Lightened(.16f) : Colours.Plate, IsOpen ? Colours.Ink : Colours.Gilt, default));
        if (_count is not null) Framed.Count(this, _badge, Badge / 2 + 1, Colours.Good, Colours.Card);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-4));
    }

    public static string IconOf(BuildFamily family) => "parts-of-the-build-menu-and-tabs/" + family switch
    {
        BuildFamily.Morale => "morale-buildings",
        BuildFamily.Farmland => "gatherers",
        BuildFamily.Industry => "workshops",
        BuildFamily.Prestige => "prestige-buildings",
        BuildFamily.Quests => "quest-buildings",
        BuildFamily.Thralls => "captive-buildings",
        _ => "rooms",
    };
}

/// <summary>A building's sign with its name and its price. What stands, and of which no more can be built, has a stamp across it (D-1103 point 4669).</summary>
internal sealed partial class ShelfSign : Pressable
{
    private const float Sign = 116, NameHigh = 38, LastHigh = 28, Stamp = 98, Face = 56;
    private readonly SignView _view;
    private readonly Icon _sign;
    private readonly Words _name;
    private readonly Control? _tier;
    private readonly RedStamp? _built;
    private readonly FaceBox? _for;
    private Control? _last;

    public ShelfSign(KitTools kit, SignView view, Action picks) : base(kit, picks)
    {
        _view = view;
        AddChild(_sign = new(kit, Signs.Of(view.Building), null) { CustomMinimumSize = Vector2.Zero });
        AddChild(_name = new(kit, view.Name, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, Align = HorizontalAlignment.Center });
        if (view.Tier is { } tier) AddChild(_tier = new TierSeal(tier, 36));
        if (view.State == SignState.Built) AddChild(_built = new(kit, Line.Of("fort-page/build/built"), Stamp, TextSize.Plain));
        if (view.GoodFor is { } who) AddChild(_for = new(kit, who.Unit, who.Look));
        Resized += Place;
    }

    public bool IsPicked { get; init { field = value; _name?.Ink = value ? Colours.Ink : Colours.OnDark; } }
    /// <summary>It can be built on the place that was pressed.</summary>
    public bool Fits { get; init; }
    public Line? WhyNotThere { get; init; }

    public override void _Ready()
    {
        _last = WhyNotThere is { } no ? new Words(Kit, no, TextSize.Small, Weight.Plain) { Ink = Colours.BadOnDark, GivesWay = true, Align = HorizontalAlignment.Center }
            : _view.Price.Count > 0 ? OnPicked(Prices.Small(Kit, _view.Price)) : null;
        if (WhyNotThere is not null) _sign.IsGrey = true;
        if (_last is not null) AddChild(_last);
        Place();
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (IsPicked || Fits || _for is not null || State is PressState.Under or PressState.Pressed)
        {
            Color ground = IsPicked ? Colours.Lit : Colours.OnDark with { A = State is PressState.Under or PressState.Pressed ? .14f : 0 };
            Framed.Card(this, box, ground, Fits ? Colours.GoodOnDark : IsPicked ? Colours.Ink : _for is not null ? Colours.Lit : Colors.Transparent);
        }
        DrawFocus(box.Grow(-4));
    }

    // Red and white are hard to read on the gold of the picked one.
    private HBoxContainer OnPicked(HBoxContainer prices)
    {
        if (IsPicked) foreach (Words number in prices.GetChildren().OfType<Words>()) number.Ink = number.Ink == Colours.BadOnDark ? Colours.Bad : Colours.Ink;
        return prices;
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float side = Math.Min(Sign, Size.X - 8);
        (_sign.Size, _sign.Position) = (new(side, side), new((Size.X - side) / 2, 3));
        if (_for is not null) (_for.Position, _for.Size) = (new(Size.X / 2 + side / 2 - Face + 10, 3), new(Face, Face));
        _tier?.Position = new(Size.X / 2 - side / 2 - 4, 3);
        _built?.Position = new Vector2((Size.X - _built.Size.X) / 2, side - _built.Size.Y * .9f).Round();
        (_name.Size, _name.Position) = (new(Size.X - 8, NameHigh), new(4, Sign + 4));
        if (_last is not null) (_last.Size, _last.Position) = (new(Size.X - 6, WhyNotThere is null ? LastHigh : 40), new(3, Sign + 4 + NameHigh - (WhyNotThere is null ? 0 : 6)));
    }
}
