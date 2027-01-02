using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Envoys;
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
    private readonly SignButton _back;
    private readonly WordButton _toTree;
    private readonly Control _name = new() { MouseFilter = MouseFilterEnum.Ignore };
    private Carving? _carving;
    private Tabs? _tabs;
    private Control? _auto;
    private SignButton? _before, _next;
    private EmbassyRoom? _embassy;
    private Key<Faction>? _faction;
    private InsideSheet? _sheet;
    private Part? _sheetIs;
    private Key<BuildingKind>? _sheetOf;
    private (Key<BuildingKind>, int Tier)? _framed;
    private UnitSelector? _chooser;
    private UpgradeOpened? _opened;
    private UpgradeView? _shown;
    private SeatView? _asked;
    private Key<BuildingKind> _building;
    private InsideView? _view;
    private FortPageView? _fort;
    private Forecast? _coming;
    private (bool HasBeds, int Waiting)? _tabbed;
    private Part _part;

    public InsidePage(KitTools kit, OpenThings open, Playing playing, Key<BuildingKind> building, Action<Goes> goes, Action<Key<BuildingKind>> toTree, Action closes)
    {
        (_kit, _open, _playing, _building, _goes, ClipContents) = (kit, open, playing, building, goes, true);
        _bar = new(kit, goes);
        _stage = new(kit);
        _crew = new(kit, Ask, Do, () => goes(Goes.Quests));
        _idle = new(kit) { Visible = false };
        _hand = new(kit, new HolidayMoves(this, _idle, () => _sheet as HolidaySheet, playing));
        _above = Print();
        _below = Print();
        _back = WayBack.Of(kit, closes);
        _toTree = new(kit, Line.Of("fort-page/build/tree"), () => toTree(_building), size: ButtonSize.Small);

        PictureBox Print() => new(kit, $"paper/buildings/{building}/br") { Modulate = Colors.White with { A = .27f } };
    }

    /// <summary>Its sheet lies there, with all that is on it.</summary>
    public event Action<InsidePage>? SheetLies;

    internal InsideView? View => _view;
    internal InsideSheet? Sheet => _sheet;
    internal Hand Hand => _hand;
    internal IdleStrip Idlers => _idle;
    internal EmbassyRoom? Embassy => _embassy;

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _stage, _crew, _idle, _above, _below, _name, _back, _toTree, _bar, _hand }) AddChild(part);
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
        OpenUpgrade(null);
        _building = building;
        Lay(game);
    }

    internal void Open(Part part)
    {
        if (_part == part) return;
        (_part, _tabbed) = (part, null);
        OpenUpgrade(null);
        if (_playing.Game() is { } game) Lay(game);
    }

    /// <summary>Escape: first who is chosen, then the brush in hand.</summary>
    public bool StepBack()
    {
        if (_opened is not null)
        {
            OpenUpgrade(null);
            return true;
        }
        if (_asked is null) return _sheet?.StepBack() ?? false;
        Choose(null);
        return true;
    }

    /// <summary>Its sheet comes up; pressed again, or none, it sinks.</summary>
    internal void OpenUpgrade(UpgradeView? upgrade)
    {
        if (upgrade is not null && _shown is { } shown && IsSame(upgrade, shown)) upgrade = null;
        _shown = upgrade;
        if (_sheet is UpgradesSheet sheet) sheet.Pick(upgrade);
        if (upgrade is null)
        {
            _opened?.Sink();
            _opened = null;
            return;
        }
        if (_playing.Game() is not { } game || _view is not { } view) return;
        if (_opened is null)
        {
            _kit.Sound("open");
            AddChild(_opened = new(_kit, _playing.ShowsGood, Buy, Do, () => OpenUpgrade(null)));
            MoveChild(_hand, -1);
        }
        _opened.Show(game.UpgradeSheet(_building, upgrade, view.Upgrades.Tiers.FirstOrDefault(tier => tier.Upgrades.Contains(upgrade))?.Tier ?? view.Tier), _building);
        Place();
    }

    private static bool IsSame(UpgradeView one, UpgradeView other) => (one.Sort, one.Kind, one.Name) == (other.Sort, other.Kind, other.Name);

    private void Buy(UpgradeView upgrade) => UpgradesSheet.Buy(_kit, _open, upgrade, Do);

    internal UpgradeOpened? Opened => _opened;
    internal Control ToTree => _toTree;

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
        if (_shown is { } shown)
        {
            // It is bought now, or there is gold for it: the sheet that is open says so.
            UpgradeView? now = view.Upgrades.All().FirstOrDefault(one => IsSame(one, shown));
            _shown = null;
            OpenUpgrade(now);
        }
        _kit.Turns.Forget(this);
        _kit.Turns.Take(this, () => _stage.Show(view.Room, _fort!.Fort.Season, isClose: view.Holiday is not null));
        (_crew.Visible, _idle.Visible) = (view.Holiday is null, view.Holiday is not null);
        _kit.Turns.Take(this, () => { if (view.Holiday is { } holiday) _idle.Show(holiday); else _crew.Show(view); });
        LayEmbassy(view);
        if (_framed != (view.Building, view.Tier)) _kit.Turns.Take(this, () => LayFrame(view, game));
        _kit.Turns.Take(this, () => LaySheet(view));
    }

    /// <summary>The factions' pennants hang in the room, and the home of the one that is open takes its place.</summary>
    private void LayEmbassy(InsideView view)
    {
        if (view.Embassy is not { } embassy)
        {
            _embassy?.QueueFree();
            _embassy = null;
            return;
        }
        if (_embassy is null)
        {
            AddChild(_embassy = new(_kit, _playing, OpenFaction));
            MoveChild(_embassy, _stage.GetIndex() + 1);
        }
        _embassy.Show(embassy);
    }

    /// <summary>None: the one that is open is rolled up.</summary>
    internal void OpenFaction(Key<Faction>? faction)
    {
        _faction = faction;
        Open(Part.Main);
        // From the upgrades the wagons come first; they take it up as they are there.
        (_sheet as EmbassySheet)?.Take(faction);
    }

    /// <summary>An envoy stands in the room, or nobody. Then there is one way on: back into the Embassy.</summary>
    private void Receive(Key<Faction>? faction)
    {
        _embassy?.Open(_faction = faction);
        foreach (Control? way in new Control?[] { _toTree, _before, _next }) way?.Visible = faction is null;
    }

    /// <summary>What hangs only on which building it is, and its tier.</summary>
    private void LayFrame(InsideView view, Reading game)
    {
        foreach (Node? old in new Node?[] { _carving, _before, _next }) old?.QueueFree();
        foreach (Node old in _name.GetChildren()) old.QueueFree();
        AddChild(_carving = new(_kit, CarvingOf.Building(view.Building.ToString(), view.Tier), Strip, isMirrored: false));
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
        // All the Gate can have are its tiers, and they stand on its own sheet.
        Part[] parts = hasBeds ? [Part.Main, Part.Beds, Part.Upgrades] : view.Gate is null ? [Part.Main, Part.Upgrades] : [Part.Main];
        // Whoever goes through the upgrades of all buildings isn't led away from them by one that has none.
        Part wanted = parts.Contains(_part) ? _part : Part.Main;
        // What a building with a menu is there for stands in that menu: here are its upgrades.
        Part shown = wanted == Part.Main && view.Leads is not null ? Part.Upgrades : wanted;
        if (isOther || _tabbed != (hasBeds, view.Upgrades.CanBuy))
        {
            _tabbed = (hasBeds, view.Upgrades.CanBuy);
            _tabs?.QueueFree();
            _tabs = new(_kit, parts.Select(part => TabOf(part, view)).ToSeq(), Array.IndexOf(parts, shown), at => { if (view.Leads is { } leads && parts[at] == Part.Main) _goes(leads); else Open(parts[at]); });
            AddChild(_tabs);
        }
        _auto?.QueueFree();
        _auto = view.Tiles?.Auto is { Does: not null } auto && shown == Part.Main ? Auto(auto) : null;
        if (_auto is not null) AddChild(_auto);

        if (isOther || _sheetIs != shown)
        {
            _sheet?.QueueFree();
            (_sheetIs, _sheetOf) = (shown, view.Building);
            _sheet = shown switch { Part.Upgrades => new UpgradesSheet(_kit, OpenUpgrade, Buy), Part.Beds => new BedsSheet(_kit), _ => InsideSheet.For(view, _kit, _playing, _goes, Buy, Receive) };
            if (shown == Part.Upgrades) Receive(null);
            AddChild(_sheet);
        }
        // Whoever is in hand hangs over everything.
        // The sheet was made anew: who is chosen from stays over it.
        if (_chooser is not null) MoveChild(_chooser, -1);
        MoveChild(_hand, -1);
        Place();
        _kit.Turns.Take(this, () =>
        {
            _sheet!.Show(view);
            if (_faction is { } wanted) (_sheet as EmbassySheet)?.Take(wanted);
            SheetLies?.Invoke(this);
        });
    }

    private static TabOf TabOf(Part part, InsideView view) => NameOf(part, view) with { Sign = SignOf(part, view), LeadsAway = part == Part.Main && view.Leads is not null };

    private static string? SignOf(Part part, InsideView view) => (part, view) switch
    {
        (Part.Upgrades, _) => Signs.Tabs + "upgrades",
        (Part.Beds, _) => Signs.Tabs + "rooms",
        (_, { Leads: Goes.Market }) => "menus-and-layers/market-menu",
        (_, { Tiles: not null } or { Embassy: not null }) => Signs.Tabs + "tiles",
        (_, { Lessons: not null }) => Signs.Is + "teaching",
        (_, { Classroom: not null }) => Signs.Numbers + "captives-held",
        (_, { Control: not null }) => Signs.Numbers + "control",
        (_, { Fame: not null } or { Gate: not null }) => Signs.Numbers + "prestige",
        (_, { Holiday: not null }) => Signs.Is + "on-vacation",
        (_, { WarRoom: not null }) => "menus-and-layers/quests",
        (_, { Contracts: not null }) => Signs.Is + "wanted-by-a-side-quest",
        _ => "buildings/" + view.Building,
    };

    private static TabOf NameOf(Part part, InsideView view) => part switch
    {
        Part.Upgrades => new(Line.Of("fort-page/inside/upgrades"), view.Upgrades.CanBuy > 0 ? view.Upgrades.CanBuy : null),
        Part.Beds => new(Line.Of("fort-page/inside/beds")),
        _ => new(view switch { { Leads: Goes.Market } => Line.Of("fort-page/inside/buy-goods"), { Tiles: not null } => Line.Of("fort-page/inside/tiles"), { Embassy: not null } => Line.Of("embassy/tab"), { Fame: not null } or { Gate: not null } => Line.Of("prestige/held"), { Lessons: not null } => Line.Of("fort-page/inside/lessons"), { Classroom: not null } => Line.Of("fort-page/inside/captives"), { Pens: not null } => Line.Of("fort-page/inside/cells"), { Control: not null } => Line.Of("fort-page/inside/control"), { Holiday: not null } => Line.Of("fort-page/inside/on-vacation"), { WarRoom: not null } => Line.Of("fort-page/inside/quests"), { Arsenal: not null } => Line.Of("fort-page/inside/battle-items"), { Contracts: not null } => Line.Of("fort-page/inside/side-quests"), _ => Line.Of("fort-page/inside/room") }),
    };

    private HBoxContainer Auto(AutoView auto)
    {
        HBoxContainer row = new() { Alignment = BoxContainer.AlignmentMode.End };
        row.AddThemeConstantOverride("separation", 8);
        row.AddChild(new Icon(_kit, "buttons/auto", Line.Of("fort-page/inside/auto")) { CustomMinimumSize = new(44, 44) });
        Kit.Pieces.Switch turns = new(_kit, auto.IsOn, _ => { if (auto.Does is { } does) _playing.Does(does); })
        {
            Tip = new(Line.Of("fort-page/inside/auto"), Line.Of("fort-page/inside/auto-says")),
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
        Key<Units.Skill>? skill = game.Def(_building).Jobs.First(one => one.Name == job).Skill;
        Seq<CandidateView> could = game.Candidates(_building, job, seat.Who?.Unit);
        _chooser = new(_kit, Picking.OfLent, one => Do(could.First(who => who.Who.Unit == one.Who.Unit).Does))
        {
            Title = title,
            Closes = () => Choose(null),
            Under = skill is null ? CardFoot.Nothing : CardFoot.StarsAndStrip,
            Finds = skill is null ? null : Gains,
            Beside = seat.Who is { } works && game.ToNoJob(works.Unit) is { } leaves ? new(_kit, Line.Of("fort-page/hand/no-job"), () => Do(leaves), size: ButtonSize.Small) : null,
        };
        _chooser.Show(could.Select(one => new Choosable(one.Who) { Beside = one.Cap is { } cap ? new(null, $"{one.Skill?.Own ?? 0}/{cap}") : null }).ToSeq(),
            PickedBy.Everybody with { Sort = skill is { } asked ? new(SortKind.Skill, asked.Name) : SortBy.Level });
        AddChild(_chooser);
        Place();

        // What the building puts out more with them.
        CardSays? Gains(PersonView who) => game.PlaceFor(who.Unit, _building, seat.Who?.Unit, job).Gain is var gain && gain != Amount.Zero ? new(Signs.Numbers + "work", Numbers.Change(gain), IsBad: gain < Amount.Zero) : null;
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float left = MathF.Round(Size.X * RoomShare), high = Size.Y - TopBar.High, room = high - Crew.High, from = left + Strip + Edge, wide = Size.X - from - Edge;
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_stage, new(0, TopBar.High, left, room));
        Lie(_crew, new(0, TopBar.High + room, left, Crew.High));
        Lie(_idle, new(0, TopBar.High + room, left, Crew.High));
        Lie(_embassy, new(0, TopBar.High, left, room));
        // Where the pennants hang, what else lies on the room makes way for them.
        float beside = _embassy is null ? 0 : Pennants.Wide;
        Lie(_toTree, new(14 + beside, TopBar.High + 80, _toTree.GetCombinedMinimumSize().X, (float)ButtonSize.Small));
        Lie(_name, new(WayBack.Ends, TopBar.High + 2, left - WayBack.Ends - 16, 64));
        Lie(_carving, new(left, TopBar.High, Strip, high));
        Lie(_above, new(left + Strip, TopBar.High, Size.X - left - Strip, high * .45f));
        Lie(_below, new(left + Strip, Size.Y - high * .5f, Size.X - left - Strip, high * .5f));
        Lie(_before, new(14 + beside, TopBar.High + room / 2 - 26, 52, 52));
        Lie(_next, new(left - 66, TopBar.High + room / 2 - 26, 52, 52));
        Lie(_tabs, new(from, TopBar.High + 6, wide, 54));
        Lie(_auto, new(Size.X - Edge - 160, TopBar.High + 8, 160, 48));
        Lie(_sheet, new(from, TopBar.High + Head + 6, wide, high - Head - Edge - 6));
        _opened?.Stand(left, Size.Y, _building);
        // At the right, so that the room and its crew are still seen.
        Lie(_chooser, new(Size.X - UnitSelector.Wide, TopBar.High, UnitSelector.Wide, high));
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

        public override void _Draw() => Framed.Plate(this, new(Vector2.Zero, Size), Colours.Plate, Colours.Gilt);
    }
}
