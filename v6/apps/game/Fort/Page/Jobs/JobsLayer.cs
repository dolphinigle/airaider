using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.OnRooms;
using Misfits.Game.Kit;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Jobs;

/// <summary>
/// The Jobs layer over the fort (concept-art.md): each building has one plate, and its workers stand on its floor as small cards. While somebody is held every
/// room says by its colour what it thinks of them.
/// </summary>
internal sealed partial class JobsLayer(KitTools kit, FortStage stage) : RoomLayer<BuildingPlateView, JobsPiece>(kit, stage)
{
    private Dictionary<Key<BuildingKind>, PlaceSays>? _says;

    /// <summary>The room they are held over keeps its colour, stronger.</summary>
    public Key<BuildingKind>? Under { private get; set { if (field != value) { field = value; QueueRedraw(); } } }

    /// <summary>What each building thinks of the one who is held, as far as it is known. Null: nobody is held.</summary>
    public void Say(Dictionary<Key<BuildingKind>, PlaceSays>? says)
    {
        _says = says;
        foreach (JobsPiece piece in Pieces.Values) piece.Says = says?.GetValueOrDefault(piece.Building);
        QueueRedraw();
    }

    /// <summary>Who has the place whose card lies there.</summary>
    public PersonView? WorkerAt(Vector2 at) => Pieces.Values.Select(piece => piece.WorkerAt(at)).FirstOrDefault(who => who is not null);

    /// <summary>The middle of their card.</summary>
    public Vector2? PlaceOf(Id<Unit> unit) => Pieces.Values.Select(piece => piece.PlaceOf(unit)).FirstOrDefault(at => at is not null);

    protected override Key<BuildingKind> BuildingOf(BuildingPlateView view) => view.Building;
    protected override JobsPiece Made(BuildingPlateView view) => new(Kit, view) { Says = _says?.GetValueOrDefault(view.Building) };

    protected override void Paint(Key<BuildingKind> building, Rect2 room)
    {
        if (_says is null)
        {
            if (Pieces.GetValueOrDefault(building)?.View.Number?.IsShort == true) Tint(room, Colours.OutOnDark, .16f, Rim);
            return;
        }
        bool isUnder = Under == building;
        switch (_says.GetValueOrDefault(building)?.Welcome)
        {
            case Welcome.Best: Tint(room, Colours.Lit, isUnder ? .36f : .24f, isUnder ? StrongRim : Rim); break;
            case Welcome.Good: Tint(room, Colours.GoodOnDark, isUnder ? .34f : .2f, isUnder ? StrongRim : Rim); break;
            case Welcome.Refused when isUnder: Tint(room, Colours.OutOnDark, .32f, StrongRim); break;
            default: Darken(room); break;
        }
    }
}
