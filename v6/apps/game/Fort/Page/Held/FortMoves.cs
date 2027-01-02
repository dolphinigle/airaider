using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Kit;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>What the page needs of the open game to move people about.</summary>
/// <param name="Game">What is open. Null: nothing yet.</param>
/// <param name="Does">Whether it was done.</param>
/// <param name="Says">Asks for a line somebody says to their new work. It may come a moment later, or never.</param>
/// <param name="Inside">Opens a building's own page.</param>
public sealed record Playing(Func<Reading?> Game, Func<Command, bool> Does, Action<Id<Unit>, Key<Skill>, Action<string>> Says, Action<Key<BuildingKind>> Inside, Action<Key<Good>> ShowsGood)
{
    /// <summary>Opens the teaching screen, with this lesson beside its list. None: whatever is best.</summary>
    public Action<LessonAsked?> Teaches { get; init; } = _ => { };
    /// <summary>Opens the quest board with the drawer of this side quest.</summary>
    public Action<Id<SideQuest>> ToSide { get; init; } = _ => { };
    /// <summary>What an envoy of this faction may greet us with today.</summary>
    public Func<Key<Faction>, Seq<string>> Greetings { get; init; } = _ => [];
    /// <summary>Somebody's voice is heard: who, and what kind of thing they say.</summary>
    public Action<string, string> Speaks { get; init; } = (_, _) => { };
}

/// <summary>
/// Playing people on the fort's page: out of a room, off a card of the row or of the Jobs layer, to another room, onto another worker, or to the row, which
/// takes the job away. While somebody is held the Jobs layer is there and says what each place thinks of them.
/// </summary>
internal sealed class FortMoves(KitTools kit, FortPage page, FortStage stage, UnitTray tray, JobsLayer layer, Playing moving) : IGround
{
    private const float Edge = 70, Drifts = 640, Ghostly = .35f, BeforeItDrifts = .4f;

    private readonly Offers _offers = new(kit, page, moving.Game);
    private bool _isFromCard;
    private float _atTheEdge;
    private Key<BuildingKind>? _goesTo;
    private bool _goesToRow;

    public Rect2 Free => page.FreeForWords;
    public CardSide? ShowsCard => CardSide.Right;

    public PersonView? PersonAt(Vector2 at)
    {
        // Only what is really under the pointer: a menu may lie over the fort.
        if (page.GetViewport().GuiGetHoveredControl() is not { } under || !page.IsAncestorOf(under)) return null;
        if (under is UnitCard) return tray.PersonAt(page.GetGlobalTransform() * at);
        if (under != stage || moving.Game() is not { } game) return null;
        return layer.Visible ? layer.WorkerAt(at) : stage.PersonAt(at) is { } person ? game.PersonView(person.Who.Unit) : null;
    }

    public Line? WhyNotHeld(PersonView who) => moving.Game()?.WhyNotHeld(who.Unit);

    public void Shake(PersonView who)
    {
        if (tray.CardOf(who.Unit) is not { } card) return;
        float left = card.Position.X;
        Tween shakes = card.CreateTween();
        foreach (float aside in new[] { -7f, 6f, -4f, 3f, 0f }) shakes.TweenProperty(card, "position:x", left + aside, .05);
    }

    public void Lifted(PersonView who, Vector2 at)
    {
        _isFromCard = page.GetViewport().GuiGetHoveredControl() is UnitCard;
        _offers.Begin(who, stage.View?.Rooms.Select(room => room.Building).OfType<Key<BuildingKind>>().Distinct() ?? []);
        stage.InHand = who.Unit;
        if (tray.CardOf(who.Unit) is { } card) card.Modulate = Colors.White with { A = Ghostly };
        page.HoldsSomebody = true;
    }

    public void Holds(Vector2 at, float seconds)
    {
        Tell();
        Rect2 free = page.FreeForFort;
        // The fort goes on beyond the upper and lower edge: it may be twenty storeys high. Whoever only passes there doesn't move it.
        Rect2 all = stage.Layout is { } fort ? stage.OnPage(fort.Bounds) : free;
        bool isUp = at.Y < free.Position.Y + Edge && all.Position.Y < free.Position.Y, isDown = at.Y > free.End.Y - Edge && at.Y < free.End.Y && all.End.Y > free.End.Y;
        _atTheEdge = at.X > free.Position.X && at.X < free.End.X && (isUp || isDown) ? _atTheEdge + seconds : 0;
        if (_atTheEdge > BeforeItDrifts) stage.Drift(new(0, (isUp ? -Drifts : Drifts) * seconds));
    }

    public PlaceSays Over(Vector2 at, bool mustKnow = false)
    {
        PlaceSays says = Found(at, mustKnow);
        layer.Under = says.Place as Key<BuildingKind>?;
        return says;
    }

    public void LetGo()
    {
        page.HoldsSomebody = false;
        layer.Under = null;
        layer.Say(null);
    }

    public bool Drop(PersonView who, PlaceSays where)
    {
        (_goesTo, _goesToRow, _isFromCard) = (where.Place as Key<BuildingKind>?, Equals(where.Place, Offers.TheRow), false);
        stage.PutDown(who.Unit);
        return moving.Does(where.Does!);
    }

    public Whereabouts? PlaceOf(Id<Unit> unit)
    {
        if (moving.Game() is not { } game) return null;
        // What was sent shows in the pictures that follow.
        if (_goesTo is { } to && !(stage.Layout?.People.Any(one => one.Who.Unit == unit && stage.View!.Rooms.Any(room => room.Where == one.Room && room.Building == to)) ?? false)) return null;
        Control? card = tray.CardOf(unit);
        if (layer.Visible && layer.PlaceOf(unit) is { } seat) return new(seat, 0, IsCard: true);
        bool isCard = _isFromCard || _goesToRow || game.PersonView(unit).Place is null;
        if (isCard && card is not null) return new(page.GetGlobalTransform().AffineInverse() * card.GetGlobalRect().GetCenter(), 0, IsCard: true);
        if (stage.PlaceOf(unit) is var (feet, centimetre)) return new(feet, centimetre, IsCard: false);
        return card is null ? null : new(card.GetGlobalRect().GetCenter(), 0, IsCard: true);
    }

    public void Landed(PersonView who, bool isGlad)
    {
        stage.InHand = null;
        if (tray.CardOf(who.Unit) is { } card) card.Modulate = Colors.White;
        if (isGlad) stage.Cheer(who.Unit);
        (_goesTo, _goesToRow) = (null, false);
        _offers.End();
    }

    public void Ask(PersonView who, Key<Skill> skill, Action<string> says) => moving.Says(who.Unit, skill, says);
    private void Tell()
    {
        if (_offers.HasNews()) layer.Say(_offers.Known);
    }

    private PlaceSays Found(Vector2 at, bool mustKnow)
    {
        if (tray.Row.HasPoint(page.GetGlobalTransform() * at)) return _offers.OnTheRow();
        return page.FreeForFort.HasPoint(at) && stage.RoomAt(at) is { Room.Building: { } building } ? _offers.At(building, layer.WorkerAt(at), mustKnow) : _offers.Nowhere();
    }
}
