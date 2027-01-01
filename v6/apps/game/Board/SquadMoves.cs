using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.People;
using Misfits.Quests;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Board;

/// <summary>Moving people into the squad, within it, and out of it again.</summary>
internal sealed class SquadMoves(SquadPage page, SquadPicker picker, Playing playing) : IGround
{
    private const string TheList = "list";
    private PersonView? _who;

    public Rect2 Free => new Rect2(Vector2.Zero, page.Size).Grow(-8);
    public CardSide? ShowsCard => null;

    public PersonView? PersonAt(Vector2 at)
    {
        // Only what is really under the pointer: a menu may lie over the page, and the item box is pressed for itself.
        if (page.GetViewport().GuiGetHoveredControl() is not { } under || !page.IsAncestorOf(under) || under is ItemBox) return null;
        Vector2 there = OnScreen(at);
        return picker.PersonAt(there) ?? (page.SeatAt(there)?.Seat?.Who is { } who ? playing.Game()?.PersonView(who.Unit) : null);
    }

    public Line? WhyNotHeld(PersonView who) => playing.Game()?.WhyNotGo(who.Unit)?.Why;

    public void Shake(PersonView who)
    {
        if (picker.CardOf(who.Unit) is not { } card) return;
        float left = card.Position.X;
        Tween shakes = card.CreateTween();
        foreach (float aside in new[] { -7f, 6f, -4f, 3f, 0f }) shakes.TweenProperty(card, "position:x", left + aside, .05);
    }

    public void Lifted(PersonView who, Vector2 at) => _who = who;
    public void Holds(Vector2 at, float seconds) { }

    public PlaceSays Over(Vector2 at, bool mustKnow = false)
    {
        Vector2 there = OnScreen(at);
        SeatColumn? over = page.SeatAt(there);
        page.Ask(over);
        if (over?.Seat is { } seat && seat.Who?.Unit != _who!.Unit)
        {
            Seq<NotePart> row = seat.Who is { } other ? [new NoteWords(_who.Name), new NoteArrow(), new NoteFace(other.Look.Name)] : [new NoteWords(_who.Name)];
            return new(Welcome.Good, [row], new PutInSquad(_who.Unit, seat.Place), seat.Place);
        }
        if (page.IsInSquad(_who!.Unit) && picker.GetGlobalRect().HasPoint(there)) return new(Welcome.None, [[new NoteIcon(Signs.Is + "idle"), new NoteWords(_who.Name)]], new TakeFromSquad(_who.Unit), TheList);
        return new(Welcome.None, [[new NoteWords(_who.Name)]], null, _who.Unit);
    }

    public void LetGo() => page.Ask(null);
    public bool Drop(PersonView who, PlaceSays where) => playing.Does(where.Does!);

    public Whereabouts? PlaceOf(Id<Unit> unit) =>
        (page.SeatOf(unit) ?? picker.CardOf(unit)) is { } card ? new(page.GetGlobalTransform().AffineInverse() * card.GetGlobalRect().GetCenter(), 0, IsCard: true) : null;

    public void Landed(PersonView who, bool isGlad) => _who = null;
    public void Ask(PersonView who, Key<Skill> skill, Action<string> says) { }
    public void Open(PersonView who) => page.GoToPeople();

    private Vector2 OnScreen(Vector2 at) => page.GetGlobalTransform() * at;
}
