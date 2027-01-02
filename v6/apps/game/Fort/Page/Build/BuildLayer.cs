using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Trade;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>
/// The Build layer over the bare fort (concept-art.md): a sign is picked from the shelf and a green place pressed, or an empty place first and then the sign;
/// a room is dragged to the place it goes to (D-1103 point 4385). What can be done and what it costs, the view says.
/// </summary>
internal sealed partial class BuildLayer : Control
{
    private const float PanelWide = 456, QuestionHigh = 56, DemolishHigh = 76, Edge = 12, Dragged = 84;

    private readonly KitTools _kit;
    private readonly FortStage _stage;
    private readonly RoomPictures _rooms;
    private readonly Control _marks = new() { MouseFilter = MouseFilterEnum.Ignore, ClipContents = true };
    private readonly Shade _shade = new();
    private readonly Shelf _shelf;
    private readonly ComingLayer _coming;
    private readonly Dictionary<Spot, PlaceMark> _laid = [];
    private Playing? _playing;
    private BuildView? _view;
    private Control? _side;
    // The sign of the room that is dragged, at the pointer.
    private readonly EdgeDrift _drift;
    private Icon? _inHand;
    // What the player holds: a sign of the shelf, an empty place, or a room that was lifted.
    private Key<BuildingKind>? _sign;
    private Spot? _place, _lifted;
    private bool _asksAgain;

    public BuildLayer(KitTools kit, FortStage stage, Action<Goes> goes)
    {
        (_kit, _stage, _rooms, _drift, MouseFilter, Visible) = (kit, stage, new(kit.Tables), new(stage), MouseFilterEnum.Ignore, false);
        AddChild(_shade);
        AddChild(_marks);
        AddChild(_coming = new(kit, stage));
        AddChild(_shelf = new(kit, Pick, () => goes(Goes.BuildingTree)));
        stage.Moved += Follow;
        stage.Pressed += Press;
        stage.Pointed += at => Under(at);
        stage.Drags = Lift;
        stage.Dropped += LetGo;
        Resized += Place;
    }

    /// <summary>A building is told about at the right: the fort has to fit beside it, or the place for it may lie behind. It stays so until the layer closes, for the camera to be quiet.</summary>
    public event Action? NeedsRoom;
    /// <summary>So much it covers at the right.</summary>
    public float CoversRight { get; private set; }

    /// <summary>The first room of a building stands, and was seen coming.</summary>
    public event Action<Key<BuildingKind>>? Built;

    /// <summary>Done when the fort may show what was built: until then it is seen coming here.</summary>
    public Task Came => _coming.Came;
    /// <summary>The fort shows it now.</summary>
    public void Stands() => _coming.Stands();

    /// <summary>Above it the camera shows the fort.</summary>
    public static float ShelfHigh => Shelf.High + Edge;

    /// <summary>A building as it will look where it stands.</summary>
    public Func<Key<BuildingKind>, string>? PictureOf { private get; set; }

    /// <summary>Where the panel begins from the top.</summary>
    public float PanelTop { private get; set; }

    public void Play(Playing playing) => _playing = playing;

    /// <summary>The fort is another one, or what it can pay.</summary>
    public void Show(BuildView view)
    {
        _view = view;
        if (Visible) Lay();
    }

    public void Begin()
    {
        Visible = true;
        if (_view?.First is { } first) _shelf.GoTo(first);
        Drop();
    }

    public void End()
    {
        (Visible, CoversRight) = (false, 0);
        HandIsEmpty();
        _coming.Clear();
        (_sign, _place, _lifted, _asksAgain) = (null, null, null, false);
    }

    /// <summary>Escape: what is in hand goes back.</summary>
    /// <returns>Whether there was anything.</returns>
    public bool PutBack()
    {
        if (_sign is null && _place is null && _lifted is null) return false;
        Drop();
        return true;
    }

    /// <summary>A building of the shelf or of the tree in hand; the one in hand pressed again goes back.</summary>
    public void Pick(Key<BuildingKind> building)
    {
        (_sign, _lifted, _asksAgain) = (_sign == building ? null : building, null, false);
        if (_view is not null) _shelf.GoTo(_view.Families.First(family => family.Signs.Any(sign => sign.Building == building)).Family);
        // The pressed place stays only if this can stand there.
        if (_place is { } place && _sign is not null && _playing?.Game()?.ToBuild(building).Places.Any(at => at.Where == place && at.Does is not null) != true) _place = null;
        Lay();
    }

    /// <summary>In hand, whatever was there before.</summary>
    public void Take(Key<BuildingKind> building)
    {
        if (_sign != building) Pick(building);
    }

    /// <summary>The shelf at this family, with nothing in hand.</summary>
    public void ShowFamily(BuildFamily family)
    {
        _shelf.GoTo(family);
        Drop();
    }

    /// <summary>For pictures and tests: presses the place, as the player would.</summary>
    internal void Press(Spot where)
    {
        _kit.Turns.Finish(_marks);
        Press(_stage.OnPage(FortLayout.FrameOf(where)).GetCenter());
    }

    internal IReadOnlyList<MarkOf> Marks { get; private set; } = [];

    private void Drop()
    {
        (_sign, _place, _lifted, _asksAgain) = (null, null, null, false);
        HandIsEmpty();
        Lay();
    }

    /// <summary>For pictures and tests: the room is dragged by its middle.</summary>
    internal void Lift(Spot where)
    {
        _kit.Turns.Finish(_marks);
        Lift(_stage.OnPage(FortLayout.FrameOf(where)).GetCenter());
    }

    /// <summary>A room that is held down comes along with the pointer, and the places it can go to are seen.</summary>
    /// <returns>Whether there is one.</returns>
    private bool Lift(Vector2 at)
    {
        if (!IsRoom(at) || _playing?.Game() is not { } game) return false;
        Spot from = MarkAt(at)!.Mark.Where;
        if (game.Lifted(from) is not { } lifted) return false;
        _kit.Sound("click");
        (_lifted, _place, _sign, _asksAgain) = (from, null, null, false);
        AddChild(_inHand = new(_kit, Signs.Of(lifted.Building), null) { Size = new(Dragged, Dragged), CustomMinimumSize = Vector2.Zero, MouseFilter = MouseFilterEnum.Ignore });
        Lay();
        Under(at);
        return true;
    }

    /// <summary>Over a green place it goes there, over the bin it asks once more, anywhere else it stays where it was.</summary>
    private void LetGo(Vector2 at)
    {
        // Escape put it back while the button was still down.
        if (_inHand is null || _lifted is not { } from || _playing?.Game() is not { } game) return;
        bool demolishes = IsOverTheBin(at);
        HandIsEmpty();
        if (demolishes) Ask(true);
        else if (MarkAt(at) is { Mark: { Kind: PlaceKind.Free, Where: var where } }) Do(game.Lifted(from).Places.First(place => place.Where == where).Does!);
        else
        {
            _kit.Sound("close");
            Drop();
        }
    }

    private void HandIsEmpty()
    {
        _inHand?.QueueFree();
        _inHand = null;
    }

    private bool IsOverTheBin(Vector2 at) => _side is DemolishHere bin && new Rect2(bin.Position, bin.Size).HasPoint(at);

    public override void _Process(double delta)
    {
        if (_inHand is not null) _drift.Holds(_inHand.Position + _inHand.Size / 2, (float)delta);
    }

    private void Press(Vector2 at)
    {
        if (!Visible || _playing?.Game() is not { } game || MarkAt(at) is not { } mark) return;
        Spot where = mark.Mark.Where;
        switch (mark.Mark.Kind)
        {
            case PlaceKind.Opening: Do(new OpenPlace(where)); break;
            case PlaceKind.Empty or PlaceKind.Picked:
                _kit.Sound("click");
                (_place, _sign, _asksAgain) = (_place == where ? null : where, null, false);
                Lay();
                break;
            // It is dragged, or opened by a double click.
            case PlaceKind.Room: break;
            case PlaceKind.Free when _sign is { } building:
                Do(game.ToBuild(building).Places.First(place => place.Where == where).Does!);
                break;
            default: _kit.Sound("deny"); break;
        }
    }

    // Once it is done the hand is empty; the page brings the new fort.
    private void Do(Command does)
    {
        if (_playing?.Does(does) != true) return;
        Drop();
        // What was missing came with it.
        if (((does as BuyMissing)?.For ?? does) is Misfits.Fort.Build build) _coming.Begin(Coming.Building, build.Where, PictureOf?.Invoke(build.Building) ?? "", () => Built?.Invoke(build.Building));
        else _kit.Sound(SoundOf(does));
    }

    private static string SoundOf(Command does) => does switch
    {
        OpenPlace { Where.Floor: < Spot.Ground } => "build-earth",
        OpenPlace => "build-land",
        MoveBuilding => "build-cloth",
        Demolish or ClosePlace => "build-off",
        _ => "click",
    };

    private void Lay()
    {
        if (_view is not { } view || _playing?.Game() is not { } game) return;
        // The fort may have changed under what is in hand.
        if (_lifted is { } gone && game.BuildingAt(gone) is null) _lifted = null;
        if (_place is { } taken && (!game.IsOpen(taken) || game.BuildingAt(taken) is not null)) _place = null;
        EmptyPlaceView? place = _place is { } pressed ? game.EmptyPlace(pressed) : null;
        LiftedRoomView? lifted = _lifted is { } from ? game.Lifted(from) : null;
        BuildingToBuildView? sign = _sign is { } picked ? game.ToBuild(picked) : null;
        _shelf.Show(view.Families, _sign, place);
        LayMarks(MarksFor(game, view, sign, lifted));
        LaySide(game, sign, place, lifted);
        Follow();
        Place();
    }

    /// <summary>A mark that says the same as before stays; the others come a few in each picture.</summary>
    private void LayMarks(List<MarkOf> marks)
    {
        Marks = marks;
        _kit.Turns.Forget(_marks);
        Dictionary<Spot, PlaceMark> before = new(_laid);
        _laid.Clear();
        foreach (MarkOf mark in marks)
        {
            if (before.GetValueOrDefault(mark.Where) is { } old && old.Mark == mark)
            {
                _laid.Add(mark.Where, old);
                before.Remove(mark.Where);
            }
            else _kit.Turns.Take(_marks, () =>
            {
                PlaceMark made = new(_kit, mark);
                _laid.Add(mark.Where, made);
                _marks.AddChild(made);
                Follow(made);
            });
        }
        foreach (PlaceMark gone in before.Values) gone.QueueFree();
    }

    private List<MarkOf> MarksFor(Reading game, BuildView view, BuildingToBuildView? sign, LiftedRoomView? lifted)
    {
        string? hangs = lifted is not null ? Signs.Of(lifted.Building) : sign is not null ? Signs.Of(sign.Sign.Building) : null;
        Seq<ChoiceOfPlace> choices = lifted?.Places ?? (_place is null ? sign?.Places : null) ?? [];
        Dictionary<Spot, ChoiceOfPlace> says = choices.ToDictionary(choice => choice.Where);
        List<MarkOf> marks = [];
        foreach (Spot where in game.OpenPlaces())
        {
            bool isEmpty = game.BuildingAt(where) is null;
            if (says.TryGetValue(where, out ChoiceOfPlace? choice))
                marks.Add(choice.Does is null ? new(where, PlaceKind.Closed, choice.WhyNot) : new(where, PlaceKind.Free, isEmpty ? null : Line.Of("fort-page/build/swap"), isEmpty ? hangs : null));
            else if (where == _place || where == _lifted) marks.Add(new(where, PlaceKind.Picked, Sign: where == _lifted ? hangs : null));
            else marks.Add(new(where, isEmpty ? PlaceKind.Empty : PlaceKind.Room));
        }
        // Where the fort can grow is hidden while something is in hand.
        if (hangs is not null || _place is not null) return marks;
        foreach (OpeningView opening in view.Openings)
            marks.Add(new(opening.Where, PlaceKind.Opening, opening.IsDug ? Line.Of("fort-page/build/dig") : Line.Of("fort-page/build/add"), Icon: opening.IsDug ? "buttons/dig" : "buttons/build-here",
                Price: opening.Price.Select(price => (price.HowMuch, price.IsShort)).FirstOrDefault((Amount.Zero, false))));
        return marks;
    }

    private void LaySide(Reading game, BuildingToBuildView? sign, EmptyPlaceView? place, LiftedRoomView? lifted)
    {
        _side?.QueueFree();
        _side = null;
        if (sign is not null)
        {
            Key<BuildingKind> building = sign.Sign.Building;
            Key<BuildingKind>? first = sign.Sign.First is [var one, ..] ? one : null;
            bool isBelow = place?.Where.Floor < 0 || place is null && sign.Places.Count > 0 && sign.Places.Where(at => at.Does is not null).All(at => at.Where.Floor < 0);
            string picture = _rooms.Of(building, sign.Sign.Tier ?? 1, isBelow, _stage.View!.Season).Key;
            _side = new BuildPanel(_kit, sign, first is { } needed ? game.BuildingName(needed) : null, picture, place is not null, () =>
            {
                if (first is { } before) Pick(before);
                else if (place is not null) Do(game.ToBuild(building).Places.First(at => at.Where == place.Where).Does!);
                else _playing!.Inside(building);
            }, () => PutBack());
        }
        else if (lifted is not null)
            _side = _asksAgain ? Again(Line.Of("fort-page/build/demolish-which", ("building", lifted.Name)), Drop, lifted.Demolish!) : lifted.Demolish is null ? null : new DemolishHere(_kit);
        else if (place is not null)
            _side = _asksAgain ? Again(Line.Of("fort-page/build/demolish-place"), () => Ask(false), place.Close!)
                : new BuildQuestion(_kit, "buttons/build-here", Line.Of("fort-page/build/what-here"), Line.Of("fort-page/build/not-now"), Drop, place.Close is null ? null : () => Ask(true));
        if (_side is null) return;
        AddChild(_side);
        if (_side is not BuildPanel) return;
        if (CoversRight == 0)
        {
            CoversRight = PanelWide + Edge;
            NeedsRoom?.Invoke();
        }
        _stage.BringIntoView(Marks.Where(mark => mark.Kind == PlaceKind.Free).Select(mark => FortLayout.FrameOf(mark.Where)));
    }

    private BuildQuestion Again(Line asks, Action no, Command does) => new(_kit, asks, no, () => Do(does));

    private void Ask(bool again)
    {
        _asksAgain = again;
        Lay();
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        (_shelf.Position, _shelf.Size) = (new(SideMenu.Wide + 6, Size.Y - Shelf.High - Edge), new(Size.X - SideMenu.Wide - 6 - Edge, Shelf.High));
        // What is said over a place doesn't shine through the shelf.
        (_marks.Size, _shade.Size) = (new(Size.X, _shelf.Position.Y), Size);
        if (_side is null) return;
        float high = _side is BuildPanel ? _shelf.Position.Y - 14 - PanelTop : _side is DemolishHere ? DemolishHigh : QuestionHigh, wide = _side is BuildPanel ? PanelWide : Math.Max(PanelWide, _side.GetCombinedMinimumSize().X);
        (_side.Position, _side.Size) = (new(Size.X - Edge - wide, PanelTop), new(wide, high));
    }

    private void Follow()
    {
        if (!Visible) return;
        _shade.Leaves([.. Marks.Select(mark => _stage.OnPage(FortLayout.FrameOf(mark.Where)))]);
        foreach (PlaceMark mark in _laid.Values) Follow(mark);
    }

    private void Follow(PlaceMark mark)
    {
        Rect2 place = _stage.OnPage(FortLayout.FrameOf(mark.Mark.Where));
        mark.Visible = new Rect2(Vector2.Zero, Size).Intersects(place);
        if (mark.Visible) mark.Lie(place);
    }

    private void Under(Vector2 at)
    {
        if (!Visible) return;
        PlaceMark? under = MarkAt(at);
        foreach (PlaceMark mark in _laid.Values) mark.IsUnder = mark == under && mark.CanBePressed;
        if (_inHand is null) return;
        _inHand.Position = at - _inHand.Size / 2;
        if (_side is DemolishHere bin) bin.IsUnder = IsOverTheBin(at);
    }

    /// <summary>A room stands there, and nothing is in hand that could go to its place.</summary>
    internal bool IsRoom(Vector2 at) => Visible && MarkAt(at) is { Mark.Kind: PlaceKind.Room };

    internal bool CanPress(Vector2 at) => Visible && MarkAt(at) is { CanBePressed: true };

    private PlaceMark? MarkAt(Vector2 at) => _laid.Values.FirstOrDefault(mark => mark.Visible && new Rect2(mark.Position, mark.Size).HasPoint(at));
}
