using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.OnRooms;
using Misfits.Game.Kit;
using Misfits.Stock;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Toggles;

/// <summary>The toggles of a building on the floor of its room, under its plate with its Effectiveness.</summary>
internal sealed partial class TogglesPiece : RoomPiece<TogglesOfView>
{
    private readonly RoomPlate _plate;
    private readonly List<TogglePlate> _toggles = [];

    public TogglesPiece(KitTools kit, TogglesOfView view) : base(view, view.Building, view.Where)
    {
        AddChild(_plate = new(kit, view.Building, view.Name, view.Tier, new PlateWords(Numbers.Times(view.Effectiveness))));
        foreach (ToggleView toggle in view.Toggles)
        {
            TogglePlate plate = new(kit, toggle);
            _toggles.Add(plate);
            AddChild(plate);
        }
    }

    public TogglePlate? ToggleAt(Vector2 at) => Visible ? _toggles.Find(toggle => OnTheFloor.BoxOf(toggle).HasPoint(at)) : null;

    public override void Lie(Rect2 room)
    {
        _plate.Lie(room);
        OnTheFloor.Lay(_toggles, TogglePlate.Whole, room);
    }
}

/// <summary>The Toggles layer (concept-art.md): the Jobs layer with toggles in place of workers. Rooms without any stay dark.</summary>
internal sealed partial class TogglesLayer : RoomLayer<TogglesOfView, TogglesPiece>
{
    private TogglePlate? _under;

    public TogglesLayer(KitTools kit, FortStage stage) : base(kit, stage)
    {
        stage.Pointed += at => Tell(ToggleAt(at));
        stage.MouseExited += () => Tell(null);
    }

    /// <summary>A good that was pressed in the column: the rooms whose toggles take it are lit, the others dark.</summary>
    public Key<Good>? Lit { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    /// <summary>What a press at this point does. None: nothing, or it only picks the building.</summary>
    public Command? DoesAt(Vector2 at) =>
        ToggleAt(at) is { View: { State: not (ToggleState.ForSale or ToggleState.Locked) } toggle } plate ? plate.IsStrength(at - plate.Position) ? toggle.Next!.Does : toggle.Does : null;

    private TogglePlate? ToggleAt(Vector2 at) => IsVisibleInTree() ? Pieces.Values.Select(piece => piece.ToggleAt(at)).FirstOrDefault(plate => plate is not null) : null;

    // The plates are only looked at; the stage under them has the pointer.
    private void Tell(TogglePlate? plate)
    {
        if (plate == _under) return;
        if (_under is { } before && IsInstanceValid(before)) Kit.Tips.Hide(before);
        _under = plate;
        if (plate is not null) Kit.Tips.Show(Kit, ToggleTip.Of(plate.View), plate);
    }

    protected override Key<BuildingKind> BuildingOf(TogglesOfView view) => view.Building;
    protected override TogglesPiece Made(TogglesOfView view) => new(Kit, view);

    protected override void Paint(Key<BuildingKind> building, Rect2 room)
    {
        if (!Pieces.TryGetValue(building, out TogglesPiece? piece) || Lit is { } good && piece.View.Toggles.All(toggle => toggle.Good.Key != good)) Darken(room);
        else if (Lit is not null) Tint(room, Colours.Lit, .2f, Rim);
        else if (piece.View.IsOut) Tint(room, Colours.OutOnDark, .16f, Rim);
    }
}
