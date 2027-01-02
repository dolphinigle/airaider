using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.AllJobs;

/// <summary>A building that was pressed on the Jobs screen: its places, on which people are put, and its own sheet as on its page.</summary>
internal sealed partial class BuildingAside : Control
{
    private const float Head = 52, Gap = 8;
    private readonly KitTools _kit;
    private readonly Control _head = new() { MouseFilter = MouseFilterEnum.Ignore }, _places = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly InsideSheet _sheet;
    private readonly List<SeatCard> _seats = [];
    private readonly SignButton _close;
    private readonly WordButton _inside;
    private InsideView _view;

    public BuildingAside(KitTools kit, Playing playing, InsideView view, Action<Goes> goes, Action closes)
    {
        (_kit, _view, MouseFilter) = (kit, view, MouseFilterEnum.Ignore);
        _sheet = InsideSheet.For(view, kit, playing, goes, buys: _ => playing.Inside(view.Building), opens: _ => { });
        _close = new(kit, "cross", Line.Of("kit/close"), closes, 44);
        _inside = new(kit, Line.Of("fort-page/build/inside"), () => playing.Inside(view.Building), size: ButtonSize.Small, icon: Signs.Of(view.Building));
        foreach (Control part in new Control[] { _head, _close, _inside, _places, _sheet }) AddChild(part);
        Resized += Place;
        LaySeats();
    }

    public IReadOnlyList<SeatCard> Seats => _seats;
    public InsideView View => _view;

    public void Show(InsideView view)
    {
        bool isSame = _view.Seats == view.Seats;
        _view = view;
        if (!isSame) LaySeats();
        Place();
    }

    /// <returns>Whether Escape had something to put back.</returns>
    public bool StepBack() => _sheet.StepBack();

    private void LaySeats()
    {
        foreach (SeatCard old in _seats) old.QueueFree();
        _seats.Clear();
        _seats.AddRange(_view.Seats.Select(seat => new SeatCard(_kit, seat, isOnPaper: true)));
        foreach (SeatCard seat in _seats) _places.AddChild(seat);
    }

    private void Place()
    {
        if (Size.X <= 0) return;
        Vector2 inside = _inside.GetCombinedMinimumSize();
        (_close.Position, _close.Size) = (new(Size.X - 46, 2), new(44, 44));
        (_inside.Position, _inside.Size) = (new(Size.X - 58 - inside.X, 1), inside);
        foreach (Node old in _head.GetChildren()) old.QueueFree();
        _head.AddChild(new TierBanner(_view.Tier, 30) { Position = new(4, 0) });
        _head.AddChild(new Words(_kit, _view.Name, TextSize.Heading, Weight.Heavy) { IsSign = true, GivesWay = true, Position = new(46, 0), Size = new(_inside.Position.X - 56, 46) });

        // All in one row, smaller if they have to be.
        float wide = _seats.Count * (SeatCard.Whole.X + Gap) - Gap, scale = Math.Min(1, Size.X / Math.Max(1, wide)), high = _seats.Count == 0 ? 0 : SeatCard.Whole.Y * scale;
        _places.Position = new(0, Head + 4);
        foreach ((int at, SeatCard seat) in _seats.Index()) (seat.Scale, seat.Position) = (new(scale, scale), new(at * (SeatCard.Whole.X + Gap) * scale, 0));
        float top = Head + 4 + high + 8;
        (_sheet.Position, _sheet.Size) = (new(0, top), new(Size.X, Size.Y - top));
        _sheet.Show(_view);
    }
}
