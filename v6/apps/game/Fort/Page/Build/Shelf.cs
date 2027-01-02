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
    private const float TabHigh = 52, Edge = 10, WidestSign = 200, TreeWide = 268;
    private readonly KitTools _kit;
    private readonly Action<Key<BuildingKind>> _picks;
    private readonly Control _signs = new() { MouseFilter = MouseFilterEnum.Ignore }, _tabs = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly DarkButton _tree;
    private Seq<FamilyView> _families = [];
    private EmptyPlaceView? _place;
    private Key<BuildingKind>? _picked;

    public Shelf(KitTools kit, Action<Key<BuildingKind>> picks, Action showsTree)
    {
        (_kit, _picks, MouseFilter) = (kit, picks, MouseFilterEnum.Ignore);
        AddChild(_tabs);
        AddChild(_signs);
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

    public override void _Draw()
    {
        Rect2 board = new(0, TabHigh, Size.X, Size.Y - TabHigh);
        Plates.Draw(this, board, isLit: false);
    }

    private void Fill()
    {
        foreach (Node old in _tabs.GetChildren().Concat(_signs.GetChildren())) old.QueueFree();
        foreach (FamilyView family in _families) _tabs.AddChild(new FamilyTab(_kit, family, () => GoTo(family.Family)) { IsOpen = family.Family == Open });
        FamilyView open = _families.First(family => family.Family == Open);
        foreach (SignView sign in open.Signs)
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
        foreach (FamilyTab tab in _tabs.GetChildren().OfType<FamilyTab>().Where(tab => !tab.IsQueuedForDeletion()))
        {
            (tab.Position, tab.Size) = (new(left, 0), new(tab.CustomMinimumSize.X, TabHigh + 2));
            left += tab.Size.X + 6;
        }
        ShelfSign[] signs = [.. _signs.GetChildren().OfType<ShelfSign>().Where(sign => !sign.IsQueuedForDeletion())];
        float wide = Math.Min(WidestSign, (Size.X - 2 * Edge) / Math.Max(1, signs.Length));
        for (int at = 0; at < signs.Length; at++) (signs[at].Position, signs[at].Size) = (new(Edge + at * wide, TabHigh + 7), new(wide - 4, Size.Y - TabHigh - 14));
        (_tree.Position, _tree.Size) = (new(Size.X - TreeWide, -6), new(TreeWide, 50));
        QueueRedraw();
    }
}

/// <summary>One family, with how many of its buildings can be built now. Locked as long as all of them are: it says what opens the first.</summary>
internal sealed partial class FamilyTab : Pressable
{
    private const float Picture = 40, Badge = 27, Lock = 28;
    private readonly Words _name;
    private readonly Words? _count;
    private readonly Vector2 _badge;

    public FamilyTab(KitTools kit, FamilyView family, Action opens) : base(kit, opens)
    {
        string name = kit.Book.Say(family.Name);
        float wide = Words.WidthOf(name, TextSize.Plain, Weight.Bold);
        bool isLocked = family.Opens is not null;
        AddChild(new Icon(kit, IconOf(family.Family), null) { CustomMinimumSize = Vector2.Zero, Position = new(8, 6), Size = new(Picture, Picture), IsGrey = isLocked, Modulate = Colors.White with { A = isLocked ? .6f : 1 } });
        AddChild(_name = new(name, TextSize.Plain, Weight.Bold) { Ink = isLocked ? Colours.OutOnDark : Colours.OnDark, Position = new(Picture + 14, 0), Size = new(wide, 52) });
        float all = Picture + 14 + wide + 14;
        if (family.Opens is { } needs)
        {
            (WhyNot, Tip) = ([needs], new(family.Name));
            AddChild(new Icon(kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = Vector2.Zero, Position = new(all - 6, 12), Size = new(Lock, Lock) });
            all += Lock;
        }
        if (family.CanBuild > 0)
        {
            _badge = new(all + Badge / 2 - 4, 26);
            AddChild(_count = new($"{family.CanBuild}", TextSize.Small, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center, Position = _badge - new Vector2(Badge, Badge) / 2, Size = new(Badge, Badge) });
            all += Badge + 6;
        }
        CustomMinimumSize = new(all, 52);
    }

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

/// <summary>A building's sign with its name and its price, or what has to stand first.</summary>
internal sealed partial class ShelfSign : Pressable
{
    private const float Sign = 116, NameHigh = 38, LastHigh = 28;
    private readonly SignView _view;
    private readonly Icon _sign;
    private readonly Words _name;
    private readonly Control? _tier;
    private Control? _last;

    public ShelfSign(KitTools kit, SignView view, Action picks) : base(kit, picks)
    {
        _view = view;
        AddChild(_sign = new(kit, Signs.Of(view.Building), null) { CustomMinimumSize = Vector2.Zero, IsGrey = view.State == SignState.Locked });
        if (view.State == SignState.Locked) _sign.Modulate = new(.72f, .72f, .72f);
        AddChild(_name = new(kit, view.Name, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true, Align = HorizontalAlignment.Center });
        if (view.Tier is { } tier) AddChild(_tier = new TierSeal(tier, 36));
        Resized += Place;
    }

    public bool IsPicked { get; init { field = value; _name?.Ink = value ? Colours.Ink : Colours.OnDark; } }
    /// <summary>It can be built on the place that was pressed.</summary>
    public bool Fits { get; init; }
    public Line? WhyNotThere { get; init; }

    public override void _Ready()
    {
        _last = WhyNotThere is { } no ? new Words(Kit, no, TextSize.Small, Weight.Plain) { Ink = Colours.BadOnDark, GivesWay = true, Align = HorizontalAlignment.Center }
            : _view.State == SignState.Locked ? First()
            : _view.Price.Count > 0 ? OnPicked(Prices.Small(Kit, _view.Price)) : null;
        if (WhyNotThere is not null) _sign.IsGrey = true;
        if (_last is not null) AddChild(_last);
        Place();
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        if (IsPicked || Fits || State is PressState.Under or PressState.Pressed)
        {
            Color ground = IsPicked ? Colours.Lit : Colours.OnDark with { A = State is PressState.Under or PressState.Pressed ? .14f : 0 };
            Framed.Card(this, box, ground, Fits ? Colours.GoodOnDark : IsPicked ? Colours.Ink : Colors.Transparent);
        }
        DrawFocus(box.Grow(-4));
    }

    // The padlock and the small sign of what comes before it; any one of several is enough.
    private HBoxContainer First()
    {
        HBoxContainer row = new() { MouseFilter = MouseFilterEnum.Ignore, Alignment = BoxContainer.AlignmentMode.Center };
        row.AddThemeConstantOverride("separation", 3);
        row.AddChild(new Icon(Kit, "states-of-things-and-buildings/locked", null) { CustomMinimumSize = new(24, 24) });
        foreach (Key<BuildingKind> first in _view.First) row.AddChild(new Icon(Kit, Signs.Of(first), null) { CustomMinimumSize = new(28, 28) });
        return row;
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
        _tier?.Position = new(Size.X / 2 - side / 2 - 4, 3);
        (_name.Size, _name.Position) = (new(Size.X - 8, NameHigh), new(4, Sign + 4));
        if (_last is not null) (_last.Size, _last.Position) = (new(Size.X - 6, WhyNotThere is null ? LastHigh : 40), new(3, Sign + 4 + NameHigh - (WhyNotThere is null ? 0 : 6)));
    }
}
