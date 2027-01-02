using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Fort.Page.AllJobs;

/// <summary>
/// The Jobs screen (concept-art.md): every building at the left by family, at the right the list of them with their workers, which can take the whole page, and
/// the people along the bottom. A building that is pressed is told about in the list's place, and the row offers who could work there.
/// </summary>
internal sealed partial class JobsPage : Screen<FortPageView>, IOpenPage
{
    private const int MostRows = 5, WideColumns = 3;
    private const float LeftShare = .6f, Edge = 12, FamilyWide = 112, FamilySign = 62, WidestSign = 122, HeadHigh = 58, LeastForWoodcut = 190, WidestWoodcut = 330, EdgeOfList = 70, Scrolls = 900;
    /// <summary>What stands in the blank end of a family's row.</summary>
    private static readonly Dictionary<BuildFamily, string> Woodcuts = new()
    {
        [BuildFamily.Farmland] = "tree-windmill",
        [BuildFamily.Industry] = "tree-forge",
        [BuildFamily.Morale] = "tree-hearth",
        [BuildFamily.Prestige] = "tree-ship",
        [BuildFamily.Thralls] = "tree-dungeon",
        [BuildFamily.Others] = "tree-wagon",
    };

    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly Action<Goes> _goes;
    private readonly TopBar _bar;
    private readonly UnitTray _tray;
    private readonly Hand _hand;
    private readonly Control _signs = new() { MouseFilter = MouseFilterEnum.Ignore }, _head = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly SignButton _back;
    private readonly Words _title;
    private readonly Icon _sign;
    private readonly List<WorkplaceRow> _narrowRows = [], _wideRows = [];
    private List<BuildingSign> _all = [];
    private (List<BuildingSign> Signs, Vector2 Size) _placed;
    private SignButton? _widen;
    private readonly ScrollList _narrow, _wide;
    private BuildingAside? _panel;
    private Forecast? _coming;
    private Seq<WorkplaceView> _workplaces = [];
    private Dictionary<Key<BuildingKind>, PlaceSays>? _says;
    private BuildFamily? _headed;
    private Key<BuildingKind>? _picked;
    private bool _isWide;

    public JobsPage(KitTools kit, Playing playing, Action<Goes> goes, Action closes)
    {
        (_kit, _playing, _goes) = (kit, playing, goes);
        _bar = new(kit, goes);
        _tray = new(kit, _ => goes(Goes.People), rows: 1);
        _hand = new(kit, new JobsMoves(kit, this, _tray, playing));
        _back = WayBack.Of(kit, closes);
        _sign = WayBack.SignOf(kit, "menus-and-layers/jobs");
        _title = new(kit, Line.Of("fort-page/layer/jobs"), TextSize.Title, Weight.Heavy) { IsSign = true, GivesWay = true };
        (_narrow, _wide) = (MadeList(_narrowRows, columns: 1), MadeList(_wideRows, WideColumns));
    }

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _signs, _narrow, _wide, _head, _back, _sign, _title, _tray, _bar, _hand }) AddChild(part);
        MakeWiden();
        _tray.HeightChanged += Place;
        Resized += Place;
        Place();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        float below = Size.Y - _tray.High;
        if (!_isWide) DrawRect(new(MathF.Round(Size.X * LeftShare), TopBar.High, 2, below - TopBar.High), Colours.Faint with { A = .6f });
        DrawRect(new(0, below - 4, Size.X, _tray.High + 4), Colours.Dark with { A = 1 });
        DrawRect(new(0, below - 4, Size.X, 2), Colours.Gilt);
    }

    void IOpenPage.Show(FortPageView fort, Forecast? coming)
    {
        _coming = coming;
        Show(fort);
    }

    /// <summary>Escape: first the good in hand, then the building that is told about, then the wide list.</summary>
    public bool StepBack()
    {
        if (_panel?.StepBack() == true) return true;
        if (_picked is not null) Pick(null);
        else if (_isWide) Widen();
        else return false;
        return true;
    }

    internal Hand Hand => _hand;
    internal UnitTray Tray => _tray;
    internal Key<BuildingKind>? Picked => _picked;
    internal void GoTo(Goes where) => _goes(where);

    internal Rect2 FreeForWords => new Rect2(0, TopBar.High, Size.X, Size.Y - TopBar.High).Grow(-8);
    internal IEnumerable<Key<BuildingKind>> Buildings => _workplaces.Select(one => one.Plate.Building);

    /// <summary>The building they are held over.</summary>
    internal Key<BuildingKind>? Under
    {
        private get;
        set
        {
            if (field == value) return;
            field = value;
            foreach (Workplace place in Places) place.IsAsked = place.View?.Plate.Building == value && value is not null;
        }
    }

    /// <summary>What each building thinks of the one who is held, as far as it is known. Null: nobody is held.</summary>
    internal void Say(Dictionary<Key<BuildingKind>, PlaceSays>? says)
    {
        _says = says;
        foreach (Workplace place in Places) place.Says = SaysOf(place);
    }

    internal bool WorksAt(Id<Unit> unit, Key<BuildingKind> building) => _workplaces.Any(one => one.Plate.Building == building && one.Plate.Seats.Any(seat => seat.Who?.Unit == unit));

    /// <summary>The card under this point of the screen.</summary>
    internal SeatCard? SeatAt(Vector2 at) => Seats.FirstOrDefault(seat => seat.GetGlobalRect().HasPoint(at));

    /// <summary>Their card at a building, if it is in sight.</summary>
    internal SeatCard? SeatOf(Id<Unit> unit) => Seats.FirstOrDefault(seat => seat.View.Who?.Unit == unit);

    internal Control? SignOf(Key<BuildingKind> building) => Places.FirstOrDefault(place => place.View?.Plate.Building == building);

    /// <summary>The building whose sign, row or panel lies there.</summary>
    internal Key<BuildingKind>? BuildingAt(Vector2 at) => _panel?.GetGlobalRect().HasPoint(at) == true ? _picked : Places.FirstOrDefault(place => place.GetGlobalRect().HasPoint(at) && (place is BuildingSign || List.GetGlobalRect().HasPoint(at)))?.View?.Plate.Building;

    /// <summary>The list goes on while somebody is held near its upper or lower end.</summary>
    internal void ScrollAtTheEdge(Vector2 at, float seconds)
    {
        Rect2 list = List.GetGlobalRect();
        if (!List.Visible || !list.HasPoint(at)) return;
        if (at.Y < list.Position.Y + EdgeOfList) List.ScrollTo(List.Place - Scrolls * seconds);
        else if (at.Y > list.End.Y - EdgeOfList) List.ScrollTo(List.Place + Scrolls * seconds);
    }

    internal void Pick(Key<BuildingKind>? building)
    {
        if (_picked == building) return;
        _picked = building;
        if (_isWide && building is not null) Widen();
        foreach (Workplace place in Places) place.IsPicked = place.View?.Plate.Building == building && building is not null;
        _kit.Turns.Take(this, () =>
        {
            LayPanel();
            Place();
        });
    }

    /// <summary>The list takes the whole page, or only its right side again.</summary>
    internal void Widen()
    {
        if (!_isWide) Pick(null);
        _isWide = !_isWide;
        ShowList();
        MakeWiden();
        Place();
        List.Show(_workplaces.Count);
    }

    protected override void Lay(FortPageView? before)
    {
        if (View.Bar != before?.Bar) _bar.Show(View.Bar);
        if (View.People != before?.People) _tray.Show(new(View.People));
        if (View.Jobs != before?.Jobs || View.Build != before?.Build)
        {
            _workplaces = View.Build.Families.SelectMany(family => family.Signs.Select(sign => View.Jobs.FirstOrDefault(plate => plate.Building == sign.Building)).OfType<BuildingPlateView>().Select(plate => new WorkplaceView(plate, family.Family))).ToSeq();
            FillSigns();
            List.Show(_workplaces.Count);
        }
        LayPanel();
        Place();
    }

    private IEnumerable<Workplace> Places => _all.Concat<Workplace>(List.Visible ? Rows.Where(row => row.Visible) : []);
    private IEnumerable<SeatCard> Seats => _panel is { } panel ? panel.Seats : Rows.Where(row => row.Visible && row.GetGlobalRect().Intersects(List.GetGlobalRect())).SelectMany(row => row.Seats);
    private PlaceSays? SaysOf(Workplace place) => place.View is { } view ? _says?.GetValueOrDefault(view.Plate.Building) : null;

    // Both stay: making one is too much for a picture.
    private ScrollList List => _isWide ? _wide : _narrow;
    private List<WorkplaceRow> Rows => _isWide ? _wideRows : _narrowRows;

    private void ShowList()
    {
        _head.Visible = _panel is null;
        (_narrow.Visible, _wide.Visible) = (_panel is null && !_isWide, _panel is null && _isWide);
    }

    private ScrollList MadeList(List<WorkplaceRow> rows, int columns)
    {
        ScrollList list = new(_kit, WorkplaceRow.High, () =>
        {
            WorkplaceRow row = new(_kit, view => Pick(view.Plate.Building));
            rows.Add(row);
            return row;
        }, (row, at) => Fill((WorkplaceRow)row, _workplaces[at]), Line.Of("fort-page/jobs/none"))
        { Columns = columns };
        list.Scrolled += Head;
        return list;
    }

    private void Fill(WorkplaceRow row, WorkplaceView view)
    {
        // With the cards of its people a row is much to make: it is blank until its turn comes.
        _kit.Turns.Forget(row);
        if (row.View != view)
        {
            row.Clear();
            _kit.Turns.Take(row, () =>
            {
                row.Show(view);
                (row.Says, row.IsPicked) = (SaysOf(row), view.Plate.Building == _picked);
            });
        }
        else (row.Says, row.IsPicked) = (SaysOf(row), view.Plate.Building == _picked);
    }

    private void MakeWiden()
    {
        _widen?.QueueFree();
        AddChild(_widen = new(_kit, "arrow", _isWide ? Line.Of("fort-page/jobs/narrow") : Line.Of("fort-page/jobs/wide"), Widen) { IsMirrored = _isWide });
        MoveChild(_widen, _back.GetIndex());
    }

    // A building that stays the same keeps its sign.
    private void FillSigns()
    {
        Dictionary<WorkplaceView, BuildingSign> before = _all.ToDictionary(sign => sign.View!);
        _all = [];
        foreach (WorkplaceView view in _workplaces)
        {
            if (!before.Remove(view, out BuildingSign? sign)) _signs.AddChild(sign = new(_kit, view, () => Pick(_picked == view.Plate.Building ? null : view.Plate.Building)) { IsPicked = view.Plate.Building == _picked });
            sign.Says = SaysOf(sign);
            _all.Add(sign);
        }
        foreach (BuildingSign gone in before.Values) gone.QueueFree();
    }

    private void LayPanel()
    {
        if (_picked is null) _tray.Only = null;
        InsideView? view = _picked is { } picked && HasView && _playing.Game() is { } game ? game.InsideView(picked, View, _coming) : null;
        if (_panel?.View.Building != view?.Building)
        {
            _panel?.QueueFree();
            _panel = null;
        }
        if (view is not null)
        {
            if (_panel is null)
            {
                AddChild(_panel = new(_kit, _playing, view, _goes, () => Pick(null)));
                MoveChild(_panel, _signs.GetIndex() + 1);
            }
            else _panel.Show(view);
            _kit.Turns.Take(this, () => { if (_picked == view.Building) _tray.Only = _playing.Game()?.WhoCouldWork(view.Building); });
        }
        ShowList();
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        float below = Size.Y - _tray.High - 4, left = _isWide ? 0 : MathF.Round(Size.X * LeftShare), wide = Size.X - left;
        Lie(_bar, new(0, 0, Size.X, TopBar.High));
        Lie(_tray, new(0, 0, Size.X, Size.Y));
        if (!_isWide) Lie(_signs, new(0, TopBar.High + HeadHigh, left, below - TopBar.High - HeadHigh));
        _signs.Visible = !_isWide;
        Lie(List, new(left + Edge, TopBar.High + HeadHigh, wide - 2 * Edge, below - TopBar.High - HeadHigh - 6));
        Lie(_title, new(WayBack.TitleFrom, TopBar.High + 2, left - WayBack.TitleFrom, HeadHigh - 2));
        _title.Visible = _sign.Visible = !_isWide;
        float head = _isWide ? WayBack.Ends : left + 2 * Edge;
        Lie(_head, new(head, TopBar.High + 4, Size.X - head, HeadHigh - 8));
        if (_widen is not null)
        {
            Lie(_widen, new(new(Size.X - Edge - _widen.CustomMinimumSize.X, TopBar.High + 6), _widen.CustomMinimumSize));
            _widen.Visible = _panel is null;
        }
        if (_panel is not null) Lie(_panel, new(left + Edge, TopBar.High + Edge, wide - 2 * Edge, below - TopBar.High - 2 * Edge));
        PlaceSigns();
        Head();
        QueueRedraw();
    }

    /// <summary>A family a row; where there are more than fit one under the other, the two smallest neighbours share one.</summary>
    private void PlaceSigns()
    {
        if (_placed == (_all, _signs.Size)) return;
        _placed = (_all, _signs.Size);
        foreach (Node old in _signs.GetChildren().Where(child => child is not BuildingSign)) old.QueueFree();
        if (_all.Count == 0 || _signs.Size.X <= 0) return;
        List<List<List<BuildingSign>>> rows = [.. _all.GroupBy(sign => sign.View!.Family).Select(family => new List<List<BuildingSign>> { family.ToList() })];
        while (rows.Count > MostRows)
        {
            int at = Enumerable.Range(0, rows.Count - 1).MinBy(one => Signs(rows[one]) + Signs(rows[one + 1]));
            rows[at].AddRange(rows[at + 1]);
            rows.RemoveAt(at + 1);
        }
        float each = Math.Min(WidestSign, rows.Min(row => (_signs.Size.X - 2 * Edge - row.Count * FamilyWide) / Signs(row)));
        float high = MathF.Floor((_signs.Size.Y - 6) / MostRows);
        foreach ((int at, List<List<BuildingSign>> row) in rows.Index())
        {
            float x = Edge, y = 4 + at * high;
            foreach (List<BuildingSign> family in row)
            {
                AddFamily(family[0].View!.Family, new(x, y, FamilyWide, high));
                x += FamilyWide;
                foreach (BuildingSign sign in family)
                {
                    Lie(sign, new(MathF.Round(x), y, MathF.Floor(each), high - 4));
                    x += each;
                }
            }
            float free = _signs.Size.X - Edge - x - 20;
            if (free < LeastForWoodcut || !Woodcuts.TryGetValue(row[^1][0].View!.Family, out string? woodcut)) continue;
            Woodcut print = new(woodcut);
            _signs.AddChild(print);
            Lie(print, new(x + 20 + Math.Max(0, free - WidestWoodcut), y + 8, Math.Min(free, WidestWoodcut), high - 22));
        }

        static int Signs(List<List<BuildingSign>> row) => row.Sum(family => family.Count);
    }

    private void AddFamily(BuildFamily family, Rect2 where)
    {
        float top = where.Position.Y + (where.Size.Y - FamilySign - 30) / 2;
        Icon sign = new(_kit, FamilyTab.IconOf(family), null) { CustomMinimumSize = Vector2.Zero };
        _signs.AddChild(sign);
        Lie(sign, new(where.GetCenter().X - FamilySign / 2, top, FamilySign, FamilySign));
        Words name = new(_kit, NameOf(family), TextSize.Plain, Weight.Heavy) { Ink = Colours.Family((int)family), Align = HorizontalAlignment.Center, GivesWay = true };
        _signs.AddChild(name);
        Lie(name, new(where.Position.X + 2, top + FamilySign + 2, where.Size.X - 4, 28));
    }

    /// <summary>Over the list stands the family of the first building in sight.</summary>
    private void Head()
    {
        if (_workplaces.Count == 0 || _workplaces[Math.Min(List.First, _workplaces.Count - 1)].Family is var family && family == _headed && _head.GetChildCount() > 0) return;
        _headed = family;
        foreach (Node old in _head.GetChildren()) old.QueueFree();
        Icon sign = new(_kit, FamilyTab.IconOf(family), null) { CustomMinimumSize = Vector2.Zero };
        _head.AddChild(sign);
        Lie(sign, new(0, 0, HeadHigh - 8, HeadHigh - 8));
        Words name = new(_kit, NameOf(family), TextSize.Heading, Weight.Heavy) { IsSign = true, Ink = Colours.Family((int)family) };
        _head.AddChild(name);
        Lie(name, new(HeadHigh, 0, 400, HeadHigh - 8));
    }

    private Line NameOf(BuildFamily family) => View.Build.Families.First(one => one.Family == family).Name;

    private static void Lie(Control part, Rect2 where) => (part.Position, part.Size) = (where.Position, where.Size);
}
