using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Jobs;

/// <summary>
/// The Jobs layer over the fort (concept-art.md): each building has one plate, and its workers stand on its floor as small cards. While somebody is held every
/// room says by its colour what it thinks of them. It lies on the stage and goes with its camera.
/// </summary>
internal sealed partial class JobsLayer : Control
{
    private const float Rim = 3, UnderRim = 6;
    /// <summary>So long a picture may take over making plates; there are up to 55 of them, and most change every week.</summary>
    private const ulong LongestMaking = 3000;

    private readonly KitTools _kit;
    private readonly FortStage _stage;
    private readonly Dictionary<Key<BuildingKind>, RoomPlate> _plates = [];
    private readonly Queue<BuildingPlateView> _toMake = new();
    private Dictionary<Key<BuildingKind>, PlaceSays>? _says;
    private Key<BuildingKind>? _under;

    public JobsLayer(KitTools kit, FortStage stage)
    {
        (_kit, _stage, MouseFilter, Visible) = (kit, stage, MouseFilterEnum.Ignore, false);
        stage.Moved += Follow;
        VisibilityChanged += Follow;
    }

    /// <summary>What stayed the same isn't made anew; the rest is made in the pictures that follow, also while nobody sees it.</summary>
    public void Show(Seq<BuildingPlateView> plates)
    {
        HashSet<Key<BuildingKind>> there = [.. plates.Select(plate => plate.Building)];
        foreach (Key<BuildingKind> gone in _plates.Keys.Where(one => !there.Contains(one)).ToList())
        {
            _plates[gone].QueueFree();
            _plates.Remove(gone);
        }
        _toMake.Clear();
        foreach (BuildingPlateView plate in plates.Where(plate => _plates.GetValueOrDefault(plate.Building)?.View != plate)) _toMake.Enqueue(plate);
    }

    /// <summary>All of them now, for a picture.</summary>
    internal void MakeAll()
    {
        while (_toMake.TryDequeue(out BuildingPlateView? next)) Make(next);
    }

    public override void _Process(double delta)
    {
        for (ulong begun = Time.GetTicksUsec(); _toMake.TryDequeue(out BuildingPlateView? next) && Time.GetTicksUsec() - begun < LongestMaking;) Make(next);
    }

    /// <summary>What each building thinks of the one who is held, as far as it is known. Null: nobody is held.</summary>
    public void Say(Dictionary<Key<BuildingKind>, PlaceSays>? says)
    {
        _says = says;
        foreach ((Key<BuildingKind> building, RoomPlate plate) in _plates) plate.Says = says?.GetValueOrDefault(building);
        QueueRedraw();
    }

    /// <summary>The room they are held over keeps its colour, stronger.</summary>
    public Key<BuildingKind>? Under
    {
        set
        {
            if (_under == value) return;
            _under = value;
            QueueRedraw();
        }
    }

    /// <summary>Who has the place whose card lies there.</summary>
    public PersonView? WorkerAt(Vector2 at) => _plates.Values.Select(plate => plate.WorkerAt(at)).FirstOrDefault(who => who is not null);

    /// <summary>The middle of their card.</summary>
    public Vector2? PlaceOf(Id<Unit> unit) => _plates.Values.Select(plate => plate.PlaceOf(unit)).FirstOrDefault(at => at is not null);

    public override void _Draw()
    {
        if (_stage.Layout is not { } fort) return;
        foreach (FortRoom room in fort.Rooms)
        {
            Rect2 box = _stage.OnPage(room.Frame);
            if (!new Rect2(Vector2.Zero, Size).Intersects(box) || room.Room.Building is not { } building) continue;
            bool isUnder = _under == building;
            if (_says is null)
            {
                if (_plates.GetValueOrDefault(building)?.View.Number?.IsShort == true) Tint(box, Colours.OutOnDark, .16f, Rim);
                continue;
            }
            switch (_says.GetValueOrDefault(building)?.Welcome)
            {
                case Welcome.Best: Tint(box, Colours.Lit, isUnder ? .36f : .24f, isUnder ? UnderRim : Rim); break;
                case Welcome.Good: Tint(box, Colours.GoodOnDark, isUnder ? .34f : .2f, isUnder ? UnderRim : Rim); break;
                case Welcome.Refused when isUnder: Tint(box, Colours.OutOnDark, .32f, UnderRim); break;
                default: DrawRect(box, Colours.Shade with { A = .62f }); break;
            }
        }
    }

    private void Tint(Rect2 box, Color colour, float strength, float rim)
    {
        DrawRect(box, colour with { A = strength });
        DrawRect(box.Grow(-rim / 2), colour, false, rim);
    }

    private void Make(BuildingPlateView view)
    {
        if (_plates.Remove(view.Building, out RoomPlate? old)) old.QueueFree();
        RoomPlate plate = new(_kit, view) { Says = _says?.GetValueOrDefault(view.Building) };
        _plates[view.Building] = plate;
        AddChild(plate);
        if (IsVisibleInTree()) Follow(plate);
    }

    private void Follow()
    {
        if (!IsVisibleInTree()) return;
        foreach (RoomPlate plate in _plates.Values) Follow(plate);
        QueueRedraw();
    }

    private void Follow(RoomPlate plate)
    {
        Rect2 room = _stage.OnPage(FortLayout.FrameOf(plate.View.Where));
        plate.Visible = new Rect2(Vector2.Zero, Size).Intersects(room);
        if (plate.Visible) plate.Lie(room);
    }
}
