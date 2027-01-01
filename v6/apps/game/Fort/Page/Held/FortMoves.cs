using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Jobs;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>What the page needs of the open game to move people about.</summary>
/// <param name="Game">What is open. Null: nothing yet.</param>
/// <param name="Does">Whether it was done.</param>
/// <param name="Says">Asks for a line somebody says to their new work. It may come a moment later, or never.</param>
public sealed record Moving(Func<Reading?> Game, Func<Command, bool> Does, Action<Id<Unit>, Key<Skill>, Action<string>> Says);

/// <summary>
/// Moving people on the fort's page: out of a room, off a card of the row or of the Jobs layer, to another room, onto another worker, or to the row, which
/// takes the job away. While somebody is held the Jobs layer is there and says what each place thinks of them.
/// </summary>
internal sealed class FortMoves(KitTools kit, FortPage page, FortStage stage, UnitTray tray, JobsLayer layer, Moving moving) : IGround
{
    /// <summary>So long a picture may take over asking the places; there are up to 55.</summary>
    private const ulong LongestAsking = 5000;
    private const string TheRow = "row";
    private const float Edge = 70, Drifts = 640, Ghostly = .35f, BeforeItDrifts = .4f;

    private readonly Dictionary<Key<BuildingKind>, PlaceSays> _known = [];
    private readonly Dictionary<Id<Unit>, PlaceSays> _onto = [];
    private readonly Queue<Key<BuildingKind>> _toAsk = new();
    private PersonView? _who;
    private PlaceSays? _nowhere;
    private bool _isFromCard;
    private float _atTheEdge;
    private Key<BuildingKind>? _best, _goesTo;
    private bool _goesToRow;

    public Rect2 Free => page.FreeForWords;

    public PersonView? PersonAt(Vector2 at)
    {
        // Only what is really under the pointer: a menu may lie over the fort.
        Control? under = page.GetViewport().GuiGetHoveredControl();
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
        (_who, _best, _isFromCard) = (who, null, page.GetViewport().GuiGetHoveredControl() is UnitCard);
        _known.Clear();
        _onto.Clear();
        _toAsk.Clear();
        foreach (Key<BuildingKind> building in stage.View?.Rooms.Select(room => room.Building).OfType<Key<BuildingKind>>().Distinct() ?? []) _toAsk.Enqueue(building);
        stage.InHand = who.Unit;
        if (tray.CardOf(who.Unit) is { } card) card.Modulate = Colors.White with { A = Ghostly };
        page.HoldsSomebody = true;
        AskOn();
    }

    public void Holds(Vector2 at, float seconds)
    {
        AskOn();
        Rect2 free = page.FreeForFort;
        // The fort goes on beyond the upper and lower edge: it may be twenty storeys high. Whoever only passes there doesn't move it.
        Rect2 all = stage.Layout is { } fort ? stage.OnPage(fort.Bounds) : free;
        bool isUp = at.Y < free.Position.Y + Edge && all.Position.Y < free.Position.Y, isDown = at.Y > free.End.Y - Edge && at.Y < free.End.Y && all.End.Y > free.End.Y;
        _atTheEdge = at.X > free.Position.X && at.X < free.End.X && (isUp || isDown) ? _atTheEdge + seconds : 0;
        if (_atTheEdge > BeforeItDrifts) stage.Drift(new(0, (isUp ? -Drifts : Drifts) * seconds));
    }

    public PlaceSays Over(Vector2 at)
    {
        PlaceSays says = Found(at);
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
        (_goesTo, _goesToRow, _isFromCard) = (where.Place as Key<BuildingKind>?, Equals(where.Place, TheRow), false);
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
        (_who, _goesTo, _goesToRow) = (null, null, false);
    }

    public void Ask(PersonView who, Key<Skill> skill, Action<string> says) => moving.Says(who.Unit, skill, says);
    public void Open(PersonView who) => page.GoTo(Goes.People);

    private void AskOn()
    {
        if (_toAsk.Count == 0 || moving.Game() is not { } game) return;
        for (ulong begun = Time.GetTicksUsec(); _toAsk.TryDequeue(out Key<BuildingKind> building);)
        {
            if (!_known.ContainsKey(building)) _known[building] = AsSaid(game, game.PlaceFor(_who!.Unit, building));
            if (Time.GetTicksUsec() - begun > LongestAsking) break;
        }
        if (_toAsk.Count == 0) CrownTheBest();
        layer.Say(_known);
    }

    private void CrownTheBest()
    {
        KeyValuePair<Key<BuildingKind>, PlaceSays> best = _known.Where(one => one.Value.Welcome == Welcome.Good && one.Value.Gain > Amount.Zero).OrderByDescending(one => one.Value.Gain).FirstOrDefault();
        if (best.Value is null) return;
        _best = best.Key;
        _known[best.Key] = best.Value with { Welcome = Welcome.Best };
    }

    private PlaceSays Found(Vector2 at)
    {
        if (moving.Game() is not { } game || _who is not { } who) return Nowhere();
        if (tray.Row.HasPoint(page.GetGlobalTransform() * at))
            return game.ToNoJob(who.Unit) is not { } leaves ? Nowhere() : new(Welcome.None, [[new NoteIcon(Signs.Is + "idle"), Say(Line.Of("fort-page/hand/no-job"))]], leaves, TheRow);
        if (!page.FreeForFort.HasPoint(at) || stage.RoomAt(at) is not { Room.Building: { } building }) return Nowhere();
        if (layer.WorkerAt(at) is { } other && other.Unit != who.Unit)
        {
            if (!_onto.TryGetValue(other.Unit, out PlaceSays? onto))
            {
                onto = AsSaid(game, game.PlaceFor(who.Unit, building, other.Unit));
                _onto[other.Unit] = onto;
            }
            return onto.Welcome == Welcome.Good && _best == building && _known[building].Gain == onto.Gain ? onto with { Welcome = Welcome.Best } : onto;
        }
        if (_known.TryGetValue(building, out PlaceSays? known)) return known;
        return _known[building] = AsSaid(game, game.PlaceFor(who.Unit, building));
    }

    /// <summary>Over nothing: who it is and what they do best.</summary>
    private PlaceSays Nowhere()
    {
        if (_nowhere is not null && _nowhere.Place is Id<Unit> of && of == _who?.Unit) return _nowhere;
        SkillView? best = _who!.Skills.MaxBy(skill => skill.Now);
        Seq<NotePart> row = best is null ? [new NoteWords(_who.Name)] : [new NoteIcon(Signs.Of(best.Skill)), new NoteWords(Numbers.Rounded(best.Now)), new NoteWords(_who.Name)];
        return _nowhere = new(Welcome.None, [row], null, _who.Unit);
    }

    private PlaceSays AsSaid(Reading game, PlaceView place)
    {
        NoteIcon building = new(Signs.Of(place.Building));
        if (place.WhyNot is { } why)
        {
            Seq<NotePart> row = place.Skill is { } lacks ? [new NoteIcon(Signs.Of(lacks), IsStruck: true), Say(Line.Of("fort-page/hand/lacks", ("skill", game.NameOf(lacks))))] : [building, Say(why)];
            return new(Welcome.Refused, [row], null, place.Building);
        }
        if (place.Does is null) return new(Welcome.None, [[building, Say(Line.Of("fort-page/hand/works-here"))]], null, place.Building);
        List<Seq<NotePart>> rows = [[building, place.Gain == Amount.Zero ? Say(Line.Of("fort-page/hand/adds-nothing")) : new NoteGain(place.Gain)]];
        if (place.Out is { } other)
        {
            PersonView goes = game.PersonView(other);
            rows.Add([new NoteFace(goes.Look.Name), new NoteWords(goes.Name), new NoteArrow(), place.OutGoes is { } to ? new NoteIcon(Signs.Of(to)) : Say(Line.Of("fort-page/hand/no-job"))]);
        }
        return new(place.Gain > Amount.Zero ? Welcome.Good : Welcome.None, rows.ToSeq(), place.Does, place.Building) { Gain = place.Gain, Skill = place.Skill };
    }

    private NoteWords Say(Line line) => new(kit.Book.Say(line));
}
