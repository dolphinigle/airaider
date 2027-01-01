using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>
/// A building from inside (concept-art.md, "The production buildings on paper"): its room with everybody at work, their cards below, its carved strip, and one
/// great sheet of paper. Only the sheet is another one in each kind of building.
/// </summary>
internal sealed partial class InsidePage : Control, IOpenPage
{
    private const float RoomShare = .602f, Strip = 56, Edge = 18, Head = 62;
    private const int TierColumns = 6;
    /// <summary>The parts of the sheet.</summary>
    internal enum Part { Main, Beds, Upgrades }

    private readonly KitTools _kit;
    private readonly Action<Goes> _goes;
    private readonly OpenThings _open;
    private readonly Playing _playing;
    private readonly TopBar _bar;
    private readonly RoomStage _stage;
    private readonly Crew _crew;
    private readonly IdleStrip _idle;
    private readonly Hand _hand;
    private readonly PictureBox _above, _below;
    private readonly SignButton _close;
    private readonly Control _name = new() { MouseFilter = MouseFilterEnum.Ignore };
    private Carving? _carving;
    private Tabs? _tabs;
    private Control? _auto;
    private SignButton? _before, _next;
    private InsideSheet? _sheet;
    private Part? _sheetIs;
    private Key<BuildingKind>? _sheetOf;
    private (Key<BuildingKind>, int Tier)? _framed;
    private Chooser? _chooser;
    private SeatView? _asked;
    private Key<BuildingKind> _building;
    private InsideView? _view;
    private FortPageView? _fort;
    private Forecast? _coming;
    private (bool HasBeds, int Waiting)? _tabbed;
    private Part _part;

    public InsidePage(KitTools kit, OpenThings open, Playing playing, Key<BuildingKind> building, Action<Goes> goes, Action closes)
    {
        (_kit, _open, _playing, _building, _goes, ClipContents) = (kit, open, playing, building, goes, true);
        _bar = new(kit, goes);
        _stage = new(kit);
        _crew = new(kit, Ask, Do);
        _idle = new(kit) { Visible = false };
        _hand = new(kit, new HolidayMoves(this, _idle, () => _sheet as HolidaySheet, playing));
        _above = Print();
        _below = Print();
        _close = new(kit, "cross", Line.Of("kit/close"), closes);

        PictureBox Print() => new(kit, $"paper/buildings/{building}/br") { Modulate = Colors.White with { A = .27f } };
    }

    internal InsideView? View => _view;
    internal InsideSheet? Sheet => _sheet;
    internal Hand Hand => _hand;
    internal IdleStrip Idlers => _idle;

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _stage, _crew, _idle, _above, _below, _name, _close, _bar, _hand }) AddChild(part);
        Resized += Place;
        Place();
    }

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Paper);

    public void Show(FortPageView fort, Forecast? coming)
    {
        if (_fort?.Bar != fort.Bar) _bar.Show(fort.Bar);
        (_fort, _coming) = (fort, coming);
        if (_playing.Game() is { } game) Lay(game);
    }

    /// <summary>To another building, with the same page open.</summary>
    internal void GoTo(Key<BuildingKind> building)
    {
        if (_building == building || _playing.Game() is not { } game) return;
        Choose(null);
        _building = building;
        Lay(game);
    }

    internal void Open(Part part)
    {
        if (_part == part) return;
        (_part, _tabbed) = (part, null);
        if (_playing.Game() is { } game) Lay(game);
    }

    /// <summary>Escape: first who is chosen, then the brush in hand.</summary>
    public bool StepBack()
    {
        if (_asked is null) return _sheet?.StepBack() ?? false;
        Choose(null);
        return true;
    }

    /// <summary>Who should have this place?</summary>
    internal void Ask(SeatView seat) => Choose(_asked == seat ? null : seat);

    private void Do(Command does)
    {
        Choose(null);
        _playing.Does(does);
    }

    /// <summary>Each part comes in a picture of its own: all of a large building at once would be too much for one.</summary>
    private void Lay(Reading game)
    {
        InsideView view = _view = game.InsideView(_building, _fort!, _coming);
        if (_asked is { } asked && !view.Seats.Contains(asked)) Choose(null);
        _kit.Turns.Forget(this);
        _kit.Turns.Take(this, () => _stage.Show(view.Room, _fort!.Fort.Season, isClose: view.Holiday is not null));
        (_crew.Visible, _idle.Visible) = (view.Holiday is null, view.Holiday is not null);
        _kit.Turns.Take(this, () => { if (view.Holiday is { } holiday) _idle.Show(holiday); else _crew.Show(view); });
        if (_framed != (view.Building, view.Tier)) _kit.Turns.Take(this, () => LayFrame(view, game));
        _kit.Turns.Take(this, () => LaySheet(view));
    }

    /// <summary>What hangs only on which building it is, and its tier.</summary>
    private void LayFrame(InsideView view, Reading game)
    {
        foreach (Node? old in new Node?[] { _carving, _before, _next }) old?.QueueFree();
        foreach (Node old in _name.GetChildren()) old.QueueFree();
        AddChild(_carving = new(_kit, new($"carvings/buildings/{view.Building}", view.Tier - 1, TierColumns), Strip, isMirrored: false));
        AddChild(_before = new(_kit, "arrow", Line.Of("fort-page/inside/before", ("building", game.BuildingName(view.Before))), () => GoTo(view.Before)));
        AddChild(_next = new(_kit, "arrow", Line.Of("fort-page/inside/next", ("building", game.BuildingName(view.Next))), () => GoTo(view.Next)) { IsMirrored = true });
        NamePlate plate = new(_kit, view.Name, view.Tier);
        _name.AddChild(plate);
        (_above.Key, _below.Key) = ($"paper/buildings/{view.Building}/tl", $"paper/buildings/{view.Building}/br");
        (_above.Visible, _below.Visible) = (_kit.Pictures.Has(_above.Key), _kit.Pictures.Has(_below.Key));
        _framed = (view.Building, view.Tier);
        Place();
    }

    private void LaySheet(InsideView view)
    {
        bool isOther = _sheetOf != view.Building;
        // The Prison has only its cells; in the Dormitory they stand beside its comforts.
        bool hasBeds = view is { Beds: not null, Need: not null };
        Part[] parts = hasBeds ? [Part.Main, Part.Beds, Part.Upgrades] : [Part.Main, Part.Upgrades];
        if (!parts.Contains(_part)) _part = Part.Main;
        if (isOther || _tabbed != (hasBeds, view.Upgrades.CanBuy))
        {
            _tabbed = (hasBeds, view.Upgrades.CanBuy);
            _tabs?.QueueFree();
            _tabs = new(_kit, parts.Select(part => TabOf(part, view)).ToSeq(), Array.IndexOf(parts, _part), at => Open(parts[at]));
            AddChild(_tabs);
        }
        _auto?.QueueFree();
        _auto = view.Tiles?.Auto is { } auto && _part == Part.Main ? Auto(auto) : null;
        if (_auto is not null) AddChild(_auto);

        if (isOther || _sheetIs != _part)
        {
            _sheet?.QueueFree();
            (_sheetIs, _sheetOf) = (_part, view.Building);
            _sheet = _part switch { Part.Upgrades => new UpgradesSheet(_kit, _open, _playing), Part.Beds => new BedsSheet(_kit), _ => InsideSheet.For(view, _kit, _playing, _goes) };
            AddChild(_sheet);
        }
        // Whoever is in hand hangs over everything.
        MoveChild(_hand, -1);
        Place();
        _kit.Turns.Take(this, () => _sheet!.Show(view));
    }

    private static TabOf TabOf(Part part, InsideView view) => NameOf(part, view) with { Sign = SignOf(part, view) };

    private static string? SignOf(Part part, InsideView view) => (part, view) switch
    {
        (Part.Upgrades, _) => Signs.Tabs + "upgrades",
        (Part.Beds, _) => Signs.Tabs + "rooms",
        (_, { Tiles: not null }) => Signs.Tabs + "tiles",
        (_, { Lessons: not null }) => Signs.Is + "teaching",
        (_, { Classroom: not null }) => Signs.Numbers + "captives-held",
        (_, { Control: not null }) => Signs.Numbers + "control",
        (_, { Holiday: not null }) => Signs.Is + "on-vacation",
        _ => "buildings/" + view.Building,
    };

    private static TabOf NameOf(Part part, InsideView view) => part switch
    {
        Part.Upgrades => new(Line.Of("fort-page/inside/upgrades"), view.Upgrades.CanBuy > 0 ? view.Upgrades.CanBuy : null),
        Part.Beds => new(Line.Of("fort-page/inside/beds")),
        _ => new(view switch { { Tiles: not null } => Line.Of("fort-page/inside/tiles"), { Lessons: not null } => Line.Of("fort-page/inside/lessons"), { Classroom: not null } => Line.Of("fort-page/inside/captives"), { Pens: not null } => Line.Of("fort-page/inside/cells"), { Control: not null } => Line.Of("fort-page/inside/control"), { Holiday: not null } => Line.Of("fort-page/inside/on-vacation"), _ => Line.Of("fort-page/inside/room") }),
    };

    private HBoxContainer Auto(AutoView auto)
    {
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.End };
        row.AddThemeConstantOverride("separation", 8);
        row.AddChild(new Icon(_kit, "buttons/auto", Line.Of("fort-page/inside/auto")) { CustomMinimumSize = new(44, 44) });
        Kit.Pieces.Switch turns = new(_kit, auto.IsOn, _ => { if (auto.Does is { } does) _playing.Does(does); })
        {
            Tip = new(Line.Of("fort-page/inside/auto"), Line.Of("fort-page/inside/auto-says")),
            WhyNot = auto.Does is null ? [Line.Of("fort-page/inside/auto-first")] : [],
            SizeFlagsVertical = SizeFlags.ShrinkCenter,
        };
        row.AddChild(turns);
        return row;
    }

    private void Choose(SeatView? seat)
    {
        _chooser?.QueueFree();
        (_chooser, _asked) = (null, seat);
        if (seat is not { Job: { } job } || _playing.Game() is not { } game) return;
        Line title = seat.IsBed ? Line.Of("fort-page/inside/who-heals") : seat.Who is { } now ? Line.Of("fort-page/inside/who-instead", ("who", now.Name)) : Line.Of("fort-page/inside/who-works");
        AddChild(_chooser = new(_kit, title, game.Candidates(_building, job, seat.Who?.Unit), one => game.PlaceFor(one.Who.Unit, _building, seat.Who?.Unit, job).Gain, seat.Who is { } works ? game.ToNoJob(works.Unit) : null, Do, () => Choose(null)));
        Place();
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float left = MathF.Round(Size.X * RoomShare), high = Size.Y - TopBar.High, room = high - Crew.High, from = left + Strip + Edge, wide = Size.X - from - Edge;
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_stage, new(0, TopBar.High, left, room));
        Lie(_crew, new(0, TopBar.High + room, left, Crew.High));
        Lie(_idle, new(0, TopBar.High + room, left, Crew.High));
        Lie(_name, new(16, TopBar.High + 14, left - 32, 64));
        Lie(_carving, new(left, TopBar.High, Strip, high));
        Lie(_above, new(left + Strip, TopBar.High, Size.X - left - Strip, high * .45f));
        Lie(_below, new(left + Strip, Size.Y - high * .5f, Size.X - left - Strip, high * .5f));
        Lie(_before, new(14, TopBar.High + room / 2 - 26, 52, 52));
        Lie(_next, new(left - 66, TopBar.High + room / 2 - 26, 52, 52));
        Lie(_close, new(Size.X - Edge - 44, TopBar.High + 8, 48, 48));
        Lie(_tabs, new(from, TopBar.High + 6, wide - 60, 54));
        Lie(_auto, new(Size.X - Edge - 220, TopBar.High + 8, 160, 48));
        Lie(_sheet, new(from, TopBar.High + Head + 6, wide, high - Head - Edge - 6));
        const float Least = 3 * 148;
        float chooser = _chooser is null ? 0 : Math.Min(room - 20, _chooser.HighFor(left - 28));
        Lie(_chooser, new(14, TopBar.High + room - chooser - 8, Math.Max(Least, left - 28), chooser));
    }

    private static void Lie(Control? part, Rect2 where)
    {
        if (part is not null) (part.Position, part.Size) = (where.Position, where.Size);
    }

    /// <summary>Its name and tier on a dark plate over the room.</summary>
    private sealed partial class NamePlate : Control
    {
        public NamePlate(KitTools kit, Line name, int tier)
        {
            string says = kit.Book.Say(name);
            float wide = Words.WidthOf(says, TextSize.Heading, Weight.Heavy);
            (Size, MouseFilter) = (new(wide + 84, 58), MouseFilterEnum.Ignore);
            AddChild(new TierBanner(tier, 36) { Position = new(14, 0) });
            AddChild(new Words(says, TextSize.Heading, Weight.Heavy) { Ink = Colours.OnDark, Position = new(62, 0), Size = new(wide + 2, 58) });
        }

        public override void _Draw() => DrawStyleBox(Ground, new(Vector2.Zero, Size));

        private static readonly StyleBoxFlat Ground = Made();

        private static StyleBoxFlat Made()
        {
            StyleBoxFlat box = new() { BgColor = Colours.Plate, BorderColor = Colours.Gilt, AntiAliasing = true };
            box.SetCornerRadiusAll(8);
            box.SetBorderWidthAll(2);
            return box;
        }
    }
}
