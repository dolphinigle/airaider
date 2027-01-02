using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>
/// The quest board (picture quest-11-board): the week's notices three across, of which two rows fill it, and at the right the map with the place above it where the side quests hang
/// once there is a Contracts Office. The board is the same from the first week on.
/// </summary>
/// <param name="stock">What the fort's page knows of a good.</param>
/// <param name="helps">What the signs mean.</param>
/// <param name="toWarRoom">Its button hangs over the map (D-1103 point 4752).</param>
/// <param name="opens">The squad for the one that is pressed: nothing is to be confirmed (D-1103 point 4390).</param>
internal sealed partial class BoardPage(KitTools kit, Playing playing, QuestAnswers answers, Func<Key<Good>, GoodView?> stock, Action<Id<Quest>> opens, Action helps, Action toWarRoom, Action closes) : Screen<QuestBoardView>
{
    private const int Across = 3;
    private const float Edge = 16, Gap = 10, HeadHigh = 66, Bar = 26, MapShape = 9f / 16, Frame = 18;
    private static readonly Vector2 Plaque = new(206, 62);
    /// <summary>The round cross in the corner, at the same place on the board and on the squad's page (D-1103 point 4391).</summary>
    internal const float CloseSide = 52;
    internal const string Wood = "quest-ui/board";
    private readonly WorldMap _map = new(kit);
    private readonly Words _title = new(kit, Line.Of("board/board"), TextSize.Key, Weight.Heavy) { IsSign = true, Ink = Colours.OnDark }, _week = new("", TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Center };
    private readonly SignButton _back = WayBack.Of(kit, closes, TopBar.High);
    private readonly WordButton _help = new(kit, Line.Of("board/help/open"), helps, size: ButtonSize.Small);
    private readonly Icon _sign = WayBack.SignOf(kit, "menus-and-layers/quests", TopBar.High);
    private readonly Ornament _plaque = new(kit, "week-plaque"), _frame = new(kit, "map-frame");
    /// <summary>Darker than the wood is drawn, so that the papers stand out.</summary>
    internal static readonly Color Dark = new(.62f, .52f, .47f);
    private readonly PictureBox _wood = new(kit, Wood, fills: true) { Modulate = Dark };
    private readonly WordButton _warRoom = new(kit, Line.Of("board/war-room"), toWarRoom, icon: "buildings/war-room");
    private readonly NewMark _new = new(kit) { Visible = false };
    private readonly SideBoard _sides = new(kit, playing, stock);
    private ScrollList? _list;
    private bool _hasToReveal;

    /// <summary>Nobody has been there yet.</summary>
    public bool IsWarRoomNew { set => _new.Visible = value; }

    public override void _Ready()
    {
        _list = new(kit, NoticeSlot.High, () => new NoticeSlot(new(kit, opens), new(kit, Line.Of("board/call-back"), () => playing.Does(new CallBackSquad()), size: ButtonSize.Small)), Fill, Line.Of("board/nothing")) { Columns = Across, Gap = Gap };
        foreach (Control part in new Control[] { _wood, _sign, _title, _plaque, _week, _list, _map, _frame, _warRoom, _sides, _help, _back }) AddChild(part);
        _warRoom.AddChild(_new);
        Resized += Place;
        Place();
    }

    public void ShowNow(Reading game)
    {
        // A chance may have been found since, which no view knows of.
        if (!Show(game.QuestBoardView())) _list?.Show(View.Notices.Count);
        _sides.ShowNow(game);
    }

    /// <summary>The drawer of this side quest.</summary>
    public void OpenSide(Id<SideQuest> quest) => _sides.Open(quest);

    /// <summary>Escape: first the drawer.</summary>
    public bool StepBack() => _sides.Close();

    protected override void Lay(QuestBoardView? before)
    {
        _week.Text = kit.Book.Say(new Line("board/week", [new("week", Amount.Of(View.Week))]));
        _map.Show(View);
        _list?.Show(View.Notices.Count);
        _hasToReveal |= before?.Sent != View.Sent;
        Reveal();
    }

    /// <summary>The one whose squad is sent is never out of sight. Opened anew, the board knows its quests before it has its size.</summary>
    private void Reveal()
    {
        if (!_hasToReveal || !HasView || _list is null || _list.Size.Y < NoticeSlot.High) return;
        _hasToReveal = false;
        if (_list.Count != View.Notices.Count) _list.Show(View.Notices.Count);
        if (View.Notices.Index().FirstOrDefault(one => one.Item.Id == View.Sent) is { Item: not null } sent) _list.Reveal(sent.Index);
    }

    private float Sharpness => GetViewport().GetStretchTransform().Scale.X;

    private void Fill(Control row, int number)
    {
        if (!HasView || playing.Game() is not { } game) return;
        QuestNotice notice = View.Notices[number];
        ((NoticeSlot)row).Show(notice, View.Season, answers.Chance(notice.Id).Last, skill => game.NameOf(skill), Sharpness, View.Sent is not null);
    }

    private void Place()
    {
        if (_list is null || Size.X <= 0) return;
        float left = Across * (NoticeCard.Whole.X + Gap) + Bar, right = Edge + left + Gap, wide = Size.X - right - Edge, high = wide * MapShape;
        _wood.Size = Size;
        (_title.Position, _title.Size) = (new(WayBack.TitleFrom, 0), new(560, HeadHigh - 2));
        // The [?] in the corner, and the week beside it.
        Vector2 help = _help.GetCombinedMinimumSize();
        (_help.Position, _help.Size) = (new(Size.X - Edge - help.X, MathF.Round((HeadHigh - help.Y) / 2)), help);
        (_plaque.Position, _plaque.Size) = (new(_help.Position.X - 10 - Plaque.X, 3), Plaque);
        (_week.Position, _week.Size) = (_plaque.Position, _plaque.Size);
        (_list.Position, _list.Size) = (new(Edge, HeadHigh), new(left, Size.Y - HeadHigh));
        (_frame.Position, _frame.Size) = (new(right, Size.Y - Edge - high), new(wide, high));
        (_map.Position, _map.Size) = (_frame.Position + new Vector2(Frame, Frame), _frame.Size - 2 * new Vector2(Frame, Frame));
        Vector2 room = _warRoom.GetCombinedMinimumSize();
        // Across the map's frame: above it the notes need the wood for their two rows, and below it lies the map.
        (_warRoom.Position, _warRoom.Size) = (new(right + MathF.Round((wide - room.X) / 2), _frame.Position.Y + Frame + 16 - room.Y), room);
        _new.Position = new(room.X - _new.Size.X + 8, -6);
        // The side quests hang over the map, and their drawer comes in under the title.
        (_sides.Position, _sides.Size) = (new(0, HeadHigh), new(Size.X, Size.Y - HeadHigh));
        _sides.Wood = new(right, 0, wide, _warRoom.Position.Y - HeadHigh);
        Reveal();
    }
}
