using Godot;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The sheet of the Contracts Office: what a request pays beyond its worth, the requests as they hang on the board, and the way there.</summary>
internal sealed partial class ContractsSheet : InsideSheet
{
    private const float HeadHigh = 52, FootHigh = 76, Sign = 44;
    private readonly KitTools _kit;
    private readonly SideNotes _notes;
    private readonly Control _head = new() { MouseFilter = MouseFilterEnum.Pass };
    private readonly WordButton _board;
    private InsideView? _view;

    public ContractsSheet(KitTools kit, Playing playing, Action<Goes> goes)
    {
        (_kit, MouseFilter) = (kit, MouseFilterEnum.Ignore);
        _notes = new(kit, playing.ToSide) { SaysNone = true };
        _board = new(kit, Line.Of("board/board"), () => goes(Goes.Quests), icon: "menus-and-layers/quests");
        foreach (Control part in new Control[] { _head, _notes, _board }) AddChild(part);
        Resized += Place;
    }

    public override void Show(InsideView view)
    {
        if (view.Contracts is not { } room) return;
        _notes.Show(room.Notes, null);
        if (_view == view) return;
        _view = view;
        Head(room);
    }

    private void Head(ContractsView room)
    {
        foreach (Node old in _head.GetChildren()) old.QueueFree();
        if (Size.X <= 0) return;
        float half = Size.X / 2;
        Put("company-numbers/gold", Line.Of("fort-page/inside/request-pays", ("gold", room.Bonus)), 0, room.Effectiveness > Share.None ? Colours.Good : Colours.Ink);
        Put("menus-and-layers/quests", new("fort-page/inside/requests", [new("now", Amount.Of(room.Notes.Count)), new("most", Amount.Of(room.Places))]), half, Colours.Ink);

        void Put(string sign, Line says, float x, Color ink)
        {
            _head.AddChild(new Icon(_kit, sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(x, 2), Size = new(Sign, Sign) });
            _head.AddChild(new Words(_kit, says, TextSize.Strong, Weight.Heavy) { GivesWay = true, Ink = ink, Position = new(x + Sign + 10, 2), Size = new(half - Sign - 22, Sign) });
        }
    }

    private void Place()
    {
        Lie(_head, new(0, 4, Size.X, HeadHigh));
        Lie(_notes, new(0, HeadHigh + 8, Size.X, Size.Y - HeadHigh - FootHigh - 8));
        Vector2 button = _board.CustomMinimumSize;
        Lie(_board, new((Size.X - button.X) / 2, Size.Y - FootHigh + (FootHigh - button.Y) / 2, button.X, button.Y));
        if (_view?.Contracts is { } room) Head(room);
    }
}
