using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>
/// The quest board (picture quest-1-selection): the week's notices three across, and at the right the map with the place above it where the side quests hang
/// once there is a Contracts Office. The board is the same from the first week on.
/// </summary>
/// <param name="opens">The squad for this one.</param>
internal sealed partial class BoardPage(KitTools kit, Playing playing, QuestAnswers answers, Action<Id<Quest>> opens, Action closes) : Screen<QuestBoardView>
{
    private const int Across = 3;
    private const float Edge = 16, Gap = 20, HeadHigh = 60, Bar = 60, MapShape = 9f / 16;
    internal static readonly Color Wood = new(.42f, .36f, .33f);
    private readonly WorldMap _map = new(kit);
    private readonly Words _title = new(kit, Line.Of("board/board"), TextSize.Title, Weight.Heavy) { Ink = Colours.OnDark }, _week = new("", TextSize.Heading, Weight.Heavy) { Ink = Colours.Gilt, Align = HorizontalAlignment.Right };
    private readonly SignButton _close = new(kit, "cross", Line.Of("kit/close"), closes);
    private readonly PictureBox _wood = new(kit, "paper/gallery", fills: true) { Modulate = Wood };
    private ScrollList? _list;

    public override void _Ready()
    {
        _list = new(kit, NoticeSlot.High, () => new NoticeSlot(new(kit, Pick), new(kit, Line.Of("board/choose"), () => { if (HasView && View.Planned is { } quest) opens(quest); }, Deed.Main)), Fill, Line.Of("board/nothing")) { Columns = Across };
        foreach (Control part in new Control[] { _wood, _title, _week, _list, _map, _close }) AddChild(part);
        Resized += Place;
        Place();
    }

    public void ShowNow(Reading game)
    {
        // A chance may have been found since, which no view knows of.
        if (!Show(game.QuestBoardView())) _list?.Show(View.Notices.Count);
    }

    protected override void Lay(QuestBoardView? before)
    {
        _week.Text = kit.Book.Say(new Line("board/week", [new("week", Amount.Of(View.Week))]));
        _map.Show(View);
        _list?.Show(View.Notices.Count);
    }

    private void Fill(Control row, int number)
    {
        if (!HasView || playing.Game() is not { } game) return;
        QuestNotice notice = View.Notices[number];
        ((NoticeSlot)row).Show(notice, View.Season, answers.Chance(notice.Id).Last, View.Planned == notice.Id, skill => game.NameOf(skill), GetViewport().GetStretchTransform().Scale.X);
    }

    // A press on the one that is picked goes on to its squad, as its button does.
    private void Pick(Id<Quest> quest)
    {
        if (View.Planned == quest) opens(quest);
        else playing.Does(new PickQuest(quest));
    }

    private void Place()
    {
        if (_list is null || Size.X <= 0) return;
        float left = Across * (NoticeCard.Whole.X + Gap) + Bar, right = Edge + left + Gap, wide = Size.X - right - Edge, high = wide * MapShape;
        _wood.Size = Size;
        (_title.Position, _title.Size) = (new(Edge + 8, 4), new(560, HeadHigh - 8));
        (_close.Position, _close.Size) = (new(Size.X - Edge - 52, 6), new(52, 52));
        (_week.Position, _week.Size) = (new(right, 8), new(wide - 64, HeadHigh - 16));
        (_list.Position, _list.Size) = (new(Edge, HeadHigh), new(left, Size.Y - HeadHigh));
        (_map.Position, _map.Size) = (new(right, Size.Y - Edge - high), new(wide, high));
    }
}
