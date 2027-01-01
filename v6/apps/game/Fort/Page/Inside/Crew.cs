using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>The band of paper under the room: a card for each who works there, each free place and the next that can be bought. Where nobody works, what the building is for.</summary>
internal sealed partial class Crew : Control
{
    public const float High = 234;
    private const float Edge = 24, Between = 12;
    private readonly KitTools _kit;
    private readonly Action<SeatView> _asks;
    private readonly Action<Command> _does;
    private readonly Action _toSquad;
    private readonly PictureBox _land;
    private readonly HBoxContainer _cards = new() { MouseFilter = MouseFilterEnum.Ignore };
    private InsideView? _view;

    /// <param name="asks">A place is pressed: who should have it?</param>
    /// <param name="toSquad">Somebody of the squad that waits in the War Room is pressed.</param>
    public Crew(KitTools kit, Action<SeatView> asks, Action<Command> does, Action toSquad)
    {
        (_kit, _asks, _does, _toSquad, MouseFilter, ClipContents) = (kit, asks, does, toSquad, MouseFilterEnum.Ignore, true);
        AddChild(_land = new(kit, "paper/workers", fills: true) { Modulate = Colors.White with { A = .3f } });
        _cards.AddThemeConstantOverride("separation", (int)Between);
        AddChild(_cards);
        Resized += Place;
    }

    public void Show(InsideView view)
    {
        if (_view is { } before && before.Building == view.Building && before.Seats == view.Seats && before.ForSale == view.ForSale && before.WarRoom?.Squad == view.WarRoom?.Squad) return;
        _view = view;
        foreach (Node old in _cards.GetChildren())
        {
            _cards.RemoveChild(old);
            old.QueueFree();
        }
        _kit.Turns.Forget(this);
        foreach (SeatView seat in view.Seats) _kit.Turns.Take(this, () => _cards.AddChild(Of(seat)));
        foreach (UpgradeView place in view.ForSale) _kit.Turns.Take(this, () => _cards.AddChild(new EmptyPlace(_kit, Line.Of("fort-page/inside/buy-place"), isBed: false, place, () => { if (place.Does is { } buys) _does(buys); })));
        Seq<PersonView> squad = view.WarRoom?.Squad ?? [];
        foreach (PersonView who in squad) _kit.Turns.Take(this, () => _cards.AddChild(new WorkerCard(_kit, who, null, Signs.Is + "on-a-quest", "", Colours.Ink, isAway: false, Line.Of("fort-page/inside/waits-to-leave"), null, _toSquad)));
        if (view.Seats.Count + view.ForSale.Count + squad.Count == 0) _cards.AddChild(new Words(_kit, view.About, TextSize.Strong) { Wraps = true, CustomMinimumSize = new(Size.X - 2 * Edge, WorkerCard.Whole.Y), SizeFlagsHorizontal = SizeFlags.ExpandFill });
        Place();
    }

    public override void _Draw()
    {
        DrawRect(new(Vector2.Zero, Size), Colours.Paper);
        DrawRect(new(0, 0, Size.X, 4), Colours.Ink);
    }

    private Pressable Of(SeatView seat)
    {
        if (seat.Who is not { } who) return new EmptyPlace(_kit, seat.IsBed ? Line.Of("fort-page/inside/free-bed") : Line.Of("fort-page/inside/free-place"), seat.IsBed, null, () => _asks(seat));
        Line says = seat switch
        {
            { IsAway: true } => Line.Of("fort-page/inside/on-quest"),
            { Treatment: { Others: 0 } heals } => Line.Of("fort-page/inside/heals", ("wound", heals.Wound), ("gold", heals.Fee)),
            { Treatment: { } heals } => Line.Of("fort-page/inside/heals-first", ("wound", heals.Wound), ("gold", heals.Fee), ("others", Amount.Of(heals.Others))),
            { IsBed: true } => Line.Of("fort-page/inside/in-bed"),
            { Job: null } => Line.Of("fort-page/inside/teaches"),
            _ => Line.Of("fort-page/inside/does", ("job", Line.Of($"fort/buildings/{_view!.Building}/job/{seat.Job}")), ("work", seat.Work ?? Amount.Zero)),
        };
        if (seat is { IsBed: true, IsAway: false }) return new WorkerCard(_kit, who, null, seat.Treatment is null ? Signs.Is + "in-a-sickbed" : Signs.Numbers + "gold", seat.Treatment is { } treated ? Numbers.Rounded(treated.Fee) : "", Colours.Ink, isAway: false, says, null, () => _asks(seat));
        return new WorkerCard(_kit, who, seat.Level, seat.Skill is { } skill ? Signs.Of(skill.Key) : Signs.Numbers + "manpower", seat.Work is { } work ? Numbers.Exact(work) : null, Colours.Ink, seat.IsAway, says, null, () => { if (seat.Job is not null) _asks(seat); });
    }

    // More than fit get smaller, all alike.
    private void Place()
    {
        if (Size.X <= 0 || _view is null) return;
        (_land.Position, _land.Size) = (Vector2.Zero, Size);
        int count = Math.Max(1, _view.Seats.Count + _view.ForSale.Count + (_view.WarRoom?.Squad.Count ?? 0));
        float wide = count * (WorkerCard.Whole.X + Between) - Between, scale = Math.Min(1, (Size.X - 2 * Edge) / wide);
        _cards.Scale = new(scale, scale);
        _cards.Size = new((Size.X - 2 * Edge) / scale, WorkerCard.Whole.Y);
        _cards.Position = new(Edge, 4 + (Size.Y - 4 - WorkerCard.Whole.Y * scale) / 2);
    }
}
