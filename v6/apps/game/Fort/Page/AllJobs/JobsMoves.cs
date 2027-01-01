using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.AllJobs;

/// <summary>Moving people on the Jobs screen: between the signs, the list, the building that is told about, and the row of cards (point 2853).</summary>
internal sealed class JobsMoves(KitTools kit, JobsPage page, UnitTray tray, Playing moving) : IGround
{
    private const float Ghostly = .35f;
    private readonly Offers _offers = new(kit, page, moving.Game);
    private bool _isFromCard, _goesToRow;
    private Key<BuildingKind>? _goesTo;

    public Rect2 Free => page.FreeForWords;
    public CardSide? ShowsCard => CardSide.Right;

    public PersonView? PersonAt(Vector2 at)
    {
        // Only what is really under the pointer: a menu may lie over the page.
        if (page.GetViewport().GuiGetHoveredControl() is not { } under || !page.IsAncestorOf(under)) return null;
        return tray.PersonAt(OnScreen(at)) ?? page.SeatAt(OnScreen(at))?.View.Who;
    }

    public Line? WhyNotHeld(PersonView who) => moving.Game()?.WhyNotHeld(who.Unit);

    public void Shake(PersonView who)
    {
        if ((tray.CardOf(who.Unit) ?? page.SeatOf(who.Unit)) is not { } card) return;
        float left = card.Position.X;
        Tween shakes = card.CreateTween();
        foreach (float aside in new[] { -7f, 6f, -4f, 3f, 0f }) shakes.TweenProperty(card, "position:x", left + aside, .05);
    }

    public void Lifted(PersonView who, Vector2 at)
    {
        _isFromCard = tray.PersonAt(OnScreen(at))?.Unit == who.Unit;
        _offers.Begin(who, page.Buildings);
        Ghost(who.Unit, Ghostly);
    }

    public void Holds(Vector2 at, float seconds)
    {
        Tell();
        page.ScrollAtTheEdge(OnScreen(at), seconds);
    }

    public PlaceSays Over(Vector2 at, bool mustKnow = false)
    {
        Vector2 there = OnScreen(at);
        PlaceSays says = tray.Row.HasPoint(there) ? _offers.OnTheRow() : page.BuildingAt(there) is { } building ? _offers.At(building, page.SeatAt(there)?.View.Who, mustKnow) : _offers.Nowhere();
        page.Under = says.Place as Key<BuildingKind>?;
        return says;
    }

    public void LetGo()
    {
        page.Under = null;
        page.Say(null);
    }

    public bool Drop(PersonView who, PlaceSays where)
    {
        (_goesTo, _goesToRow, _isFromCard) = (where.Place as Key<BuildingKind>?, Equals(where.Place, Offers.TheRow), false);
        return moving.Does(where.Does!);
    }

    public Whereabouts? PlaceOf(Id<Unit> unit)
    {
        // What was sent shows in the view that follows.
        if (_goesTo is { } to && !page.WorksAt(unit, to)) return null;
        bool isCard = _isFromCard || _goesToRow;
        Control? place = isCard ? tray.CardOf(unit) ?? page.SeatOf(unit) : page.SeatOf(unit) ?? (_goesTo is { } there ? page.SignOf(there) : null) ?? tray.CardOf(unit);
        return place is null ? null : new(page.GetGlobalTransform().AffineInverse() * place.GetGlobalRect().GetCenter(), 0, IsCard: true);
    }

    public void Landed(PersonView who, bool isGlad)
    {
        Ghost(who.Unit, 1);
        (_goesTo, _goesToRow) = (null, false);
        _offers.End();
    }

    public void Ask(PersonView who, Key<Skill> skill, Action<string> says) => moving.Says(who.Unit, skill, says);
    public void Open(PersonView who) => page.GoTo(Goes.People);

    private void Tell()
    {
        if (_offers.HasNews()) page.Say(_offers.Known);
    }

    private void Ghost(Id<Unit> unit, float alpha)
    {
        foreach (Control? card in new[] { tray.CardOf(unit), page.SeatOf(unit) }) card?.Modulate = Colors.White with { A = alpha };
    }

    private Vector2 OnScreen(Vector2 at) => page.GetGlobalTransform() * at;
}
