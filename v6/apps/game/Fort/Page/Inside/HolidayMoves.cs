using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Who is on vacation is changed by hand: somebody idle is put onto a guest's card, or a guest onto somebody idle, and the two swap.</summary>
/// <param name="sheet">None while another part of the page is open.</param>
internal sealed class HolidayMoves(Control page, IdleStrip strip, Func<HolidaySheet?> sheet, Playing playing) : IGround
{
    private const float Ghostly = .35f;
    private VacationPlaceView? _leaves;

    public Rect2 Free => new Rect2(0, TopBar.High, page.Size.X, page.Size.Y - TopBar.High).Grow(-8);
    // Over the room: the guests are at the right.
    public CardSide? ShowsCard => CardSide.Left;

    public PersonView? PersonAt(Vector2 at)
    {
        // Only what is really under the pointer: a menu may lie over the page.
        if (page.GetViewport().GuiGetHoveredControl() is not { } under || !page.IsAncestorOf(under)) return null;
        return strip.IsVisibleInTree() ? strip.At(OnScreen(at))?.Who ?? sheet()?.At(OnScreen(at))?.Guest.Who : null;
    }

    public Line? WhyNotHeld(PersonView who) => playing.Game()?.HolidayView().Idle.FirstOrDefault(one => one.Who.Unit == who.Unit)?.WhyNot;

    public void Shake(PersonView who)
    {
        if (CardOf(who.Unit) is not { } card) return;
        float left = card.Position.X;
        Tween shakes = card.CreateTween();
        foreach (float aside in new[] { -7f, 6f, -4f, 3f, 0f }) shakes.TweenProperty(card, "position:x", left + aside, .05);
    }

    public void Lifted(PersonView who, Vector2 at)
    {
        _leaves = playing.Game()?.HolidayView().Places.FirstOrDefault(place => place.Guests.Any(guest => guest.Who.Unit == who.Unit));
        strip.Held = who;
        if (_leaves is null) sheet()?.CanBeHad = true;
        CardOf(who.Unit)?.Modulate = Colors.White with { A = Ghostly };
    }

    public void Holds(Vector2 at, float seconds) { }

    public PlaceSays Over(Vector2 at, bool mustKnow = false)
    {
        Id<Unit> held = strip.Held!.Unit;
        if (_leaves is { } place) return strip.At(OnScreen(at)) is { } idle ? Swaps(idle.WhyNot, idle.Who, () => place.ToVacation(idle.Who.Unit, held)) : Nowhere();
        return sheet()?.At(OnScreen(at)) is var (theirs, guest) ? Swaps(null, guest.Who, () => theirs.ToVacation(held, guest.Who.Unit)) : Nowhere();
    }

    public void LetGo()
    {
        strip.Held = null;
        sheet()?.CanBeHad = false;
    }

    public bool Drop(PersonView who, PlaceSays where) => playing.Does(where.Does!);

    public Whereabouts? PlaceOf(Id<Unit> unit) => CardOf(unit) is { } card ? new(page.GetGlobalTransform().AffineInverse() * card.GetGlobalRect().GetCenter(), 0, IsCard: true) : null;

    public void Landed(PersonView who, bool isGlad) => CardOf(who.Unit)?.Modulate = Colors.White;

    public void Ask(PersonView who, Key<Skill> skill, Action<string> says) { }

    public void Open(PersonView who) { }

    private static PlaceSays Swaps(Line? whyNot, PersonView other, Func<Command> does) =>
        new(whyNot is null ? Welcome.Best : Welcome.Refused, [[new NoteFace($"{other.Look}"), new NoteArrow(), new NoteWords(other.Name)]], whyNot is null ? does() : null, other.Unit);

    private PlaceSays Nowhere() => new(Welcome.None, [[new NoteWords(strip.Held!.Name)]], null, null);

    private Control? CardOf(Id<Unit> unit) => sheet()?.CardOf(unit) ?? strip.CardOf(unit);

    private Vector2 OnScreen(Vector2 at) => page.GetGlobalTransform() * at;
}
