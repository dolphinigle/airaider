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
    private const float Edge = 16, Gap = 14, HeadHigh = 102, BarHigh = 172, SeatGap = 11, Inside = 24;
    private readonly KitTools _kit;
    private readonly Playing _playing;
    private readonly QuestAnswers _answers;
    private readonly Action<SquadSheet> _sent;
    private readonly PictureBox _wood;
    private readonly Ornament _bar, _frame;
    private readonly SignButton _close;
    private readonly WordButton _clear, _auto, _send;
    private const int TabGap = 8;
    private const double StampIsSeen = .6;
    private readonly HBoxContainer _tabs = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Pass };
    private readonly NoticeCard _notice;
    private readonly Control _middle = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Gauge _win, _hurt;
    private readonly SquadPicker _picker;
    private readonly ItemsPanel _items;
    private readonly Hand _hand;
    private readonly ItemHand _itemHand;
    private readonly List<SeatColumn> _seats = [];
    /// <summary>Over everything while they leave: a press anywhere ends it.</summary>
    private readonly Control _skip = new() { Visible = false };
    private SquadStage? _stage;
    private RouteRow? _route;

    public SquadPage(KitTools kit, Playing playing, QuestAnswers answers, Action<SquadSheet> sent, Action back)
    {
        (_kit, _playing, _answers, _sent) = (kit, playing, answers, sent);
        _wood = new(kit, BoardPage.Wood, fills: true);
        (_bar, _frame) = (new(kit, "seat-bar"), new(kit, "map-frame") { ZIndex = 1 });
        _close = new(kit, "cross", Line.Of("kit/close"), back);
        _clear = new(kit, Line.Of("board/clear"), () => playing.Does(new ClearSquad()));
        _auto = new(kit, Line.Of("board/auto-pick"), Fill);
        _send = new(kit, Line.Of("board/send"), Send, Deed.Main, ButtonSize.Large);
        _notice = new(kit, _ => { }) { HasChance = false };
        _win = new(kit, null, Line.Of("board/win"));
        _hurt = new(kit, "quest-and-route/injury-chance", Line.Of("board/injury"));
        _picker = new(kit, columns: 4);
        _itemHand = new(kit, playing, Ask);
        _items = new(kit, playing, _itemHand, () => OpenItems(null)) { Visible = false };
        _hand = new(kit, new SquadMoves(this, _picker, playing));
        _tabs.AddThemeConstantOverride("separation", TabGap);
    }

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _wood, _close, _tabs, _notice, _bar, _middle, _frame, _win, _hurt, _clear, _auto, _send, _picker, _items, _hand, _skip }) AddChild(part);
        _skip.GuiInput += happened =>
        {
            if (happened is InputEventMouseButton { Pressed: true }) Sent();
        };
        Resized += Place;
        Place();
    }

    public void ShowNow(Reading game)
    {
        if (IsLeaving || game.SquadSheet() is not { } sheet) return;
        if (!Show(sheet) && HasView) Place();
        Answer<QuestChance?> chance = _answers.Chance(sheet.Notice.Id);
        _win.Show(chance.Last?.Won, chance.IsKnown);
        _hurt.Show(chance.Last?.Hurt, chance.IsKnown);
        _picker.Show(game.Roster(), sheet.Notice.Squad);
        Tabs(game);
        _items.Show(sheet);
        bool isEmpty = sheet.Notice.Squad.Count == 0;
        _clear.Visible = !isEmpty;
        bool isFull = sheet.Notice.Squad.Count >= sheet.Notice.Size;
        _auto.WhyNot = isFull && game.Refuse(new AutoSquad(sheet.Notice.Squad)) is { } no ? [no.Why] : [];
        _auto.IsWorking = !isFull && !_answers.Fits(sheet.Notice.Id).IsKnown;
        _send.WhyNot = sheet.Lacks switch { SquadLacks.People => [Line.Of("board/needs-people")], SquadLacks.AMerc => [Line.Of("board/needs-a-merc")], _ => [] };
    }

    /// <summary>Escape: first the battle items.</summary>
    public bool StepBack()
    {
        if (IsLeaving)
        {
            Sent();
            return true;
        }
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

    internal bool IsInSquad(Id<Unit> unit) => HasView && View.Notice.Squad.Contains(unit);
    /// <param name="at">On the screen.</param>
    internal SeatColumn? SeatAt(Vector2 at) => _seats.Find(seat => seat.GetGlobalRect().HasPoint(at));
    internal Control? SeatOf(Id<Unit> unit) => _seats.Find(seat => seat.Seat?.Who?.Unit == unit);

    /// <summary>Somebody is held over this seat.</summary>
    internal void Ask(SeatColumn? over)
    {
        foreach (SeatColumn seat in _seats) seat.IsAsked = seat == over;
    }

    /// <summary>A battle item is held: whoever could take it glows.</summary>
    private void Ask(Func<int, bool>? takes)
    {
        foreach (SeatColumn seat in _seats) seat.IsAsked = seat.Seat is { } of && takes?.Invoke(of.Place) == true;
        _items.Ask(takes);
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
            SeatColumn seat = new(_kit, _itemHand, place => OpenItems(place));
            _seats.Add(seat);
            _middle.AddChild(seat);
        }
        Place();
    }

    private bool IsLeaving => _skip.Visible;

    /// <summary>They cheer, one of them shouts, they walk out and the notice is stamped: about four seconds.</summary>
    internal async void Send()
    {
        OpenItems(null);
        _skip.Visible = true;
        Shout? shout = await _answers.Shouts();
        if (!IsInstanceValid(this) || !IsLeaving || _stage is not { } stage) return;
        // The route makes room for what is said.
        _route?.GetParent<Control>().Hide();
        stage.Leave(shout, View.Notice.Step, _answers.Hears, () =>
        {
            _notice.Send();
            GetTree().CreateTimer(StampIsSeen).Timeout += () =>
            {
                if (IsInstanceValid(stage) && stage == _stage) Sent();
            };
        });
    }

    private void Sent()
    {
        (_skip.Visible, _notice.IsSent) = (false, false);
        _stage?.QueueFree();
        _stage = null;
        _sent(View);
    }

    private void Fill()
    {
        if (_answers.Fits(View.Notice.Id) is { IsKnown: true, Last: { } squad }) _playing.Does(new AutoSquad(squad.Select(goer => goer.Unit).ToSeq()));
    }

    private void Tabs(Reading game)
    {
        foreach (Node old in _tabs.GetChildren()) old.QueueFree();
        Seq<QuestNotice> notices = game.QuestBoardView().Notices;
        float wide = QuestTab.WideOf(notices.Count, _tabs.Size.X, TabGap);
        foreach (QuestNotice notice in notices)
            _tabs.AddChild(new QuestTab(_kit, notice, _answers.Chance(notice.Id).Last, notice.Id == View.Notice.Id, wide, () => _playing.Does(new PickQuest(notice.Id))));
    }

    private void Place()
    {
        if (!IsInsideTree() || Size.X <= 0) return;
        float middle = Edge + NoticeCard.Whole.X + Gap, seats = 3 * SeatColumn.Whole.X + 2 * SeatGap, right = middle + seats + Gap, seatTop = Size.Y - BarHigh - SeatColumn.Whole.Y, stageHigh = seatTop - HeadHigh - 10;
        (_wood.Size, _skip.Size) = (Size, Size);
        (_bar.Position, _bar.Size) = (new(middle - 6, Size.Y - BarHigh + 2), new(seats + 12, BarHigh - 6));
        (_frame.Position, _frame.Size) = (new(middle, HeadHigh), new(seats, stageHigh));
        (_close.Position, _close.Size) = (new(Size.X - Edge - BoardPage.CloseSide, 3), new(BoardPage.CloseSide, BoardPage.CloseSide));
        float room = _tabs.Size.X;
        (_tabs.Position, _tabs.Size) = (new(Edge, 7), new(_close.Position.X - Edge - Gap, QuestTab.High));
        if (_tabs.Size.X != room && HasView && _playing.Game() is { } now) Tabs(now);
        _notice.Position = new(Edge, HeadHigh + 8);
        (_middle.Position, _middle.Size) = (new(middle, HeadHigh), new(seats, Size.Y - HeadHigh));
        (_picker.Position, _picker.Size) = (new(right, HeadHigh), new(Size.X - right - Edge, Size.Y - HeadHigh - Edge));
        (_items.Position, _items.Size) = (_picker.Position, _picker.Size);
        float bar = Size.Y - BarHigh + (BarHigh - Gauge.Wide) / 2;
        (_win.Position, _hurt.Position) = (new(middle + 14, bar), new(middle + Gauge.Wide + 26, bar));
        // Send at the end, and before it Clear over Auto-Pick.
        foreach (WordButton button in new[] { _send, _auto, _clear }) button.Size = button.CustomMinimumSize;
        float end = middle + seats - 18 - _send.Size.X, half = bar + Gauge.Wide / 2, wide = Math.Max(_auto.Size.X, _clear.Size.X);
        _send.Position = new(end, half - _send.Size.Y / 2);
        (_clear.Size, _auto.Size) = (new(wide, _clear.Size.Y), new(wide, _auto.Size.Y));
        (_clear.Position, _auto.Position) = (new(end - 14 - wide, half - 5 - _clear.Size.Y), new(end - 14 - wide, half + 5));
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
                Ornament paper = new(_kit, "slip") { Position = new(Inside + 8, Inside + 6), Size = new(seats - 2 * Inside - 16, 66) };
                paper.AddChild(_route = new(_kit, View.Notice, skill => now.NameOf(skill), new(seats - 2 * Inside - 76, 50)) { Position = new(30, 8) });
                _middle.AddChild(paper);
            }
            (_stage.Position, _stage.Size) = (new(Inside, Inside), size - 2 * new Vector2(Inside, Inside));
            _stage.Show(View, now.QuestBoardView().Season, place => Along(place) - Inside, sharp);
        }
    }
}
