using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>
/// The squad for the picked quest (picture quest-2-assignment): the other quests as tabs, its notice at the left, the squad on the stage over their seats, two
/// gauges that answer every change, and everybody who could go at the right.
/// </summary>
internal sealed partial class SquadPage : Screen<SquadSheet>
{
    private const float Edge = 16, Gap = 14, HeadHigh = 102, BarHigh = 172, SeatGap = 11;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly QuestAnswers _answers;
    private readonly Action _people;
    private readonly PictureBox _wood;
    private readonly SignButton _close;
    private readonly WordButton _clear, _auto, _send;
    private readonly HBoxContainer _tabs = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Pass };
    private readonly NoticeCard _notice;
    private readonly Control _middle = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Gauge _win, _hurt;
    private readonly SquadPicker _picker;
    private readonly ItemsPanel _items;
    private readonly Hand _hand;
    private readonly List<SeatColumn> _seats = [];
    private SquadStage? _stage;
    private RouteRow? _route;

    public SquadPage(KitTools kit, Playing playing, QuestAnswers answers, Action people, Action back)
    {
        (_kit, _playing, _answers, _people) = (kit, playing, answers, people);
        _wood = new(kit, BoardPage.Wood, fills: true);
        _close = new(kit, "cross", Line.Of("kit/close"), back);
        _clear = new(kit, Line.Of("board/clear"), () => playing.Does(new ClearSquad()));
        _auto = new(kit, Line.Of("board/auto-pick"), Fill);
        _send = new(kit, Line.Of("board/send"), back, Deed.Main, ButtonSize.Large);
        _notice = new(kit, _ => { }) { HasChance = false };
        _win = new(kit, null, Line.Of("board/win"));
        _hurt = new(kit, "quest-and-route/injury-chance", Line.Of("board/injury"));
        _picker = new(kit, columns: 4);
        _items = new(kit, playing, () => OpenItems(null)) { Visible = false };
        _hand = new(kit, new SquadMoves(this, _picker, playing));
        _tabs.AddThemeConstantOverride("separation", 8);
    }

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _wood, _close, _tabs, _notice, _middle, _win, _hurt, _clear, _auto, _send, _picker, _items, _hand }) AddChild(part);
        Resized += Place;
        Place();
    }

    public void ShowNow(Reading game)
    {
        if (game.SquadSheet() is not { } sheet) return;
        if (!Show(sheet) && HasView) Place();
        Answer<QuestChance?> chance = _answers.Chance(sheet.Notice.Id);
        _win.Show(chance.Last?.Won, chance.IsKnown);
        _hurt.Show(chance.Last?.Hurt, chance.IsKnown);
        _picker.Show(game.Roster(), sheet.Notice.Squad);
        Tabs(game);
        _items.Show(sheet);
        bool isEmpty = sheet.Notice.Squad.Count == 0, isFull = sheet.Notice.Squad.Count >= sheet.Notice.Size;
        _clear.Visible = !isEmpty;
        _auto.Visible = !isFull;
        _auto.IsWorking = !isFull && !_answers.Fits(sheet.Notice.Id).IsKnown;
        _send.WhyNot = sheet.Lacks switch { SquadLacks.People => [Line.Of("board/needs-people")], SquadLacks.AMerc => [Line.Of("board/needs-a-merc")], _ => [] };
    }

    /// <summary>Escape: first the battle items.</summary>
    public bool StepBack()
    {
        if (!_items.Visible) return false;
        OpenItems(null);
        return true;
    }

    /// <param name="place">Whose box was pressed. None: the list of people comes back.</param>
    internal void OpenItems(int? place)
    {
        (_items.Visible, _picker.Visible) = (place is not null, place is null);
        if (place is { } seat) _items.For(seat);
    }

    internal void GoToPeople() => _people();
    internal bool IsInSquad(Id<Unit> unit) => HasView && View.Notice.Squad.Contains(unit);
    /// <param name="at">On the screen.</param>
    internal SeatColumn? SeatAt(Vector2 at) => _seats.Find(seat => seat.GetGlobalRect().HasPoint(at));
    internal Control? SeatOf(Id<Unit> unit) => _seats.Find(seat => seat.Seat?.Who?.Unit == unit);

    /// <summary>Somebody is held over this seat.</summary>
    internal void Ask(SeatColumn? over)
    {
        foreach (SeatColumn seat in _seats) seat.IsAsked = seat == over;
    }

    protected override void Lay(SquadSheet? before)
    {
        if (before?.Notice.Id != View.Notice.Id)
        {
            _stage?.QueueFree();
            _stage = null;
        }
        while (_seats.Count > View.Seats.Count)
        {
            _seats[^1].QueueFree();
            _seats.RemoveAt(_seats.Count - 1);
        }
        while (_seats.Count < View.Seats.Count)
        {
            SeatColumn seat = new(_kit, place => OpenItems(place));
            _seats.Add(seat);
            _middle.AddChild(seat);
        }
        Place();
    }

    private void Fill()
    {
        if (_answers.Fits(View.Notice.Id) is { IsKnown: true, Last: { } squad }) _playing.Does(new AutoSquad(squad.Select(goer => goer.Unit).ToSeq()));
    }

    private void Tabs(Reading game)
    {
        foreach (Node old in _tabs.GetChildren()) old.QueueFree();
        foreach (QuestNotice notice in game.QuestBoardView().Notices.AsEnumerable())
            _tabs.AddChild(new QuestTab(_kit, notice, _answers.Chance(notice.Id).Last, notice.Id == View.Notice.Id, () => _playing.Does(new PickQuest(notice.Id))));
    }

    private void Place()
    {
        if (!IsInsideTree() || Size.X <= 0) return;
        float middle = Edge + NoticeCard.Whole.X + Gap, seats = 3 * SeatColumn.Whole.X + 2 * SeatGap, right = middle + seats + Gap, seatTop = Size.Y - BarHigh - SeatColumn.Whole.Y, stageHigh = seatTop - HeadHigh - 10;
        _wood.Size = Size;
        (_close.Position, _close.Size) = (new(Size.X - Edge - BoardPage.CloseSide, 6), new(BoardPage.CloseSide, BoardPage.CloseSide));
        (_tabs.Position, _tabs.Size) = (new(Edge, 7), new(_close.Position.X - Edge - Gap, QuestTab.High));
        _notice.Position = new(Edge, HeadHigh + 8);
        (_middle.Position, _middle.Size) = (new(middle, HeadHigh), new(seats, Size.Y - HeadHigh));
        (_picker.Position, _picker.Size) = (new(right, HeadHigh), new(Size.X - right - Edge, Size.Y - HeadHigh - Edge));
        (_items.Position, _items.Size) = (_picker.Position, _picker.Size);
        float bar = Size.Y - BarHigh + 8;
        (_win.Position, _hurt.Position) = (new(middle, bar), new(middle + Gauge.Wide + 20, bar));
        float end = middle + seats;
        foreach (WordButton button in new[] { _send, _auto, _clear })
        {
            button.Size = button.CustomMinimumSize;
            end -= button.Size.X;
            button.Position = new(end, bar + (Gauge.Wide - button.Size.Y) / 2);
            end -= 12;
        }
        if (!HasView || _playing.Game() is not { } game) return;
        float sharpness = GetViewport().GetStretchTransform().Scale.X;
        _notice.Show(View.Notice, game.QuestBoardView().Season, null, isPlanned: false, skill => game.NameOf(skill), sharpness);
        foreach (SeatColumn seat in _seats)
        {
            SquadSeat of = View.Seats[_seats.IndexOf(seat)];
            seat.Position = new(Along(of.Place) - SeatColumn.Whole.X / 2, seatTop - HeadHigh);
            seat.Show(of, skill => game.NameOf(skill));
        }
        Stage(game, new(seats, stageHigh), sharpness);

        // The first stands foremost, and everybody looks to the right.
        float Along(int place) => seats / 2 + ((_seats.Count - 1) / 2f - (place - 1)) * (SeatColumn.Whole.X + SeatGap);

        void Stage(Reading now, Vector2 size, float sharp)
        {
            if (_stage is null)
            {
                _stage = new(_kit, now.QuestBoardView().Season);
                _middle.AddChild(_stage);
                _middle.MoveChild(_stage, 0);
                _route?.GetParent().QueueFree();
                Plate paper = new(Colours.Card) { Position = new(10, 10), Size = new(seats - 20, 62) };
                paper.AddChild(_route = new(_kit, View.Notice, skill => now.NameOf(skill), new(seats - 60, 50)) { Position = new(20, 6) });
                _middle.AddChild(paper);
            }
            _stage.Size = size;
            _stage.Show(View, now.QuestBoardView().Season, Along, sharp);
        }
    }
}

/// <summary>One of the week's quests over the squad's page: its name, how hard it is, its chance.</summary>
internal sealed partial class QuestTab : Pressable
{
    public const float High = 88;
    private const float Wide = 252;
    private readonly bool _isOpen;
    private readonly Color _cloth;

    public QuestTab(KitTools kit, QuestNotice notice, QuestChance? chance, bool isOpen, Action opens) : base(kit, opens)
    {
        (_isOpen, _cloth, CustomMinimumSize) = (isOpen, notice.Client is { } client ? new(client.Cloth) : Colours.Faint, new(Wide, High));
        const float Skull = 20, Seal = 66;
        AddChild(new Words(kit, notice.Called, TextSize.Plain, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(10, 6), Size = new(Wide - 20, 32) });
        for (int skull = 0; skull < notice.Skulls; skull++) AddChild(new Icon(kit, "quest-and-route/difficulty", null) { CustomMinimumSize = Vector2.Zero, Position = new(16 + skull * (Skull + 3), 48), Size = new(Skull, Skull) });
        AddChild(new WaxSeal { Position = new(Wide - Seal - 12, 30), Size = new(Seal, Seal) });
        AddChild(new Words(chance is null ? "…" : NoticeCard.Percent(chance.Won), TextSize.Plain, Weight.Heavy) { Ink = Colours.Card, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(Wide - Seal - 6, 46), Size = new(Seal - 12, 34) });
    }

    public override void _Draw()
    {
        StyleBoxFlat look = new() { BgColor = _isOpen ? Colours.PickedCard : State is PressState.Under or PressState.Pressed ? Colours.Card : Colours.Paper.Darkened(.12f), BorderColor = _isOpen ? Colours.Picked : _cloth, AntiAliasing = true };
        look.SetBorderWidthAll(_isOpen ? 5 : 4);
        look.SetCornerRadiusAll(9);
        DrawStyleBox(look, new(Vector2.Zero, Size));
        DrawFocus(new(Vector2.Zero, Size));
    }
}
