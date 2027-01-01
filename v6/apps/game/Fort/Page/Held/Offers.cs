using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Held;

/// <summary>
/// What every building says to the one in hand, in the words of the note beside them. There are up to 55, so they are asked a few a picture; who takes the
/// place of whom is asked only when it is under the pointer.
/// </summary>
internal sealed class Offers(KitTools kit, Func<Reading?> game)
{
    /// <summary>The row of cards as a place: no job.</summary>
    public const string TheRow = "row";
    /// <summary>So long a picture may take over asking.</summary>
    private const ulong LongestAsking = 5000;

    private readonly Dictionary<Id<Unit>, PlaceSays> _onto = [];
    private readonly Queue<Key<BuildingKind>> _toAsk = new();
    private PersonView? _who;
    private PlaceSays? _nowhere;
    private Key<BuildingKind>? _best;

    /// <summary>What has been answered so far.</summary>
    public Dictionary<Key<BuildingKind>, PlaceSays> Known { get; } = [];

    public PersonView? Who => _who;

    public void Begin(PersonView who, IEnumerable<Key<BuildingKind>> buildings)
    {
        (_who, _best) = (who, null);
        Known.Clear();
        _onto.Clear();
        _toAsk.Clear();
        foreach (Key<BuildingKind> building in buildings) _toAsk.Enqueue(building);
    }

    public void End() => _who = null;

    /// <returns>Whether there is something new to show.</returns>
    public bool AskOn()
    {
        if (_toAsk.Count == 0 || game() is not { } now) return false;
        for (ulong begun = Time.GetTicksUsec(); _toAsk.TryDequeue(out Key<BuildingKind> building);)
        {
            if (!Known.ContainsKey(building)) Known[building] = AsSaid(now, now.PlaceFor(_who!.Unit, building));
            if (Time.GetTicksUsec() - begun > LongestAsking) break;
        }
        if (_toAsk.Count == 0) CrownTheBest();
        return true;
    }

    /// <param name="other">Whose card in it they are held over.</param>
    public PlaceSays At(Key<BuildingKind> building, PersonView? other)
    {
        if (game() is not { } now || _who is not { } who) return Nowhere();
        if (!Known.TryGetValue(building, out PlaceSays? known)) Known[building] = known = AsSaid(now, now.PlaceFor(who.Unit, building));
        if (other is null || other.Unit == who.Unit) return known;
        if (!_onto.TryGetValue(other.Unit, out PlaceSays? onto)) _onto[other.Unit] = onto = AsSaid(now, now.PlaceFor(who.Unit, building, other.Unit));
        return onto.Welcome == Welcome.Good && _best == building && known.Gain == onto.Gain ? onto with { Welcome = Welcome.Best } : onto;
    }

    public PlaceSays OnTheRow() => game()?.ToNoJob(_who!.Unit) is not { } leaves ? Nowhere() : new(Welcome.None, [[new NoteIcon(Signs.Is + "idle"), Say(Line.Of("fort-page/hand/no-job"))]], leaves, TheRow);

    /// <summary>Over nothing: who it is and what they do best.</summary>
    public PlaceSays Nowhere()
    {
        if (_nowhere is not null && _nowhere.Place is Id<Unit> of && of == _who?.Unit) return _nowhere;
        SkillView? best = _who!.Skills.MaxBy(skill => skill.Now);
        Seq<NotePart> row = best is null ? [new NoteWords(_who.Name)] : [new NoteIcon(Signs.Of(best.Skill)), new NoteWords(Numbers.Rounded(best.Now)), new NoteWords(_who.Name)];
        return _nowhere = new(Welcome.None, [row], null, _who.Unit);
    }

    private void CrownTheBest()
    {
        KeyValuePair<Key<BuildingKind>, PlaceSays> best = Known.Where(one => one.Value.Welcome == Welcome.Good && one.Value.Gain > Amount.Zero).OrderByDescending(one => one.Value.Gain).FirstOrDefault();
        if (best.Value is null) return;
        _best = best.Key;
        Known[best.Key] = best.Value with { Welcome = Welcome.Best };
    }

    private PlaceSays AsSaid(Reading now, PlaceView place)
    {
        NoteIcon building = new(Signs.Of(place.Building));
        if (place.WhyNot is { } why)
        {
            Seq<NotePart> row = place.Skill is { } lacks ? [new NoteIcon(Signs.Of(lacks), IsStruck: true), Say(Line.Of("fort-page/hand/lacks", ("skill", now.NameOf(lacks))))] : [building, Say(why)];
            return new(Welcome.Refused, [row], null, place.Building);
        }
        if (place.Does is null) return new(Welcome.None, [[building, Say(Line.Of("fort-page/hand/works-here"))]], null, place.Building);
        List<Seq<NotePart>> rows = [[building, place.Gain == Amount.Zero ? Say(Line.Of("fort-page/hand/adds-nothing")) : new NoteGain(place.Gain)]];
        if (place.Out is { } other)
        {
            PersonView goes = now.PersonView(other);
            rows.Add([new NoteFace(goes.Look.Name), new NoteWords(goes.Name), new NoteArrow(), place.OutGoes is { } to ? new NoteIcon(Signs.Of(to)) : Say(Line.Of("fort-page/hand/no-job"))]);
        }
        return new(place.Gain > Amount.Zero ? Welcome.Good : Welcome.None, rows.ToSeq(), place.Does, place.Building) { Gain = place.Gain, Skill = place.Skill };
    }

    private NoteWords Say(Line line) => new(kit.Book.Say(line));
}
