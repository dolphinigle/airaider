using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Build;

/// <summary>Where a place and a sign lie now, for whoever is shown how to build (D-1103 point 4574).</summary>
internal sealed partial class BuildLayer
{
    /// <summary>A place was pressed, and waits for what is built there.</summary>
    public bool HasPlace => _place is not null;

    /// <summary>An empty place on which this can be built now, as near to the middle as there is one; the camera goes there. None: there is none, or it can't be paid.</summary>
    public Spot? PlaceFor(Key<BuildingKind> building)
    {
        if (_playing?.Game() is not { } game) return null;
        Vector2 middle = _stage.InSight.GetCenter();
        Spot[] places = [.. game.ToBuild(building).Places.Where(place => place.Does is not null && game.BuildingAt(place.Where) is null).Select(place => place.Where)
            .OrderBy(where => _stage.OnPage(FortLayout.FrameOf(where)).GetCenter().DistanceSquaredTo(middle))];
        if (places is not [var nearest, ..]) return null;
        _stage.BringIntoView([FortLayout.FrameOf(nearest)]);
        return nearest;
    }

    /// <summary>On the whole screen. None: its mark isn't there, or not in sight.</summary>
    public Rect2? At(Spot place) => Visible && _laid.GetValueOrDefault(place) is { Visible: true } mark ? mark.GetGlobalRect() : null;

    /// <summary>An empty place lies there, and nothing over it.</summary>
    public bool IsEmptyPlace(Vector2 onScreen) =>
        Visible && onScreen.Y - GlobalPosition.Y < _shelf.Position.Y && MarkAt(onScreen - GlobalPosition) is { Mark.Kind: PlaceKind.Empty };

    /// <summary>The shelf shows its family.</summary>
    public void ShowSign(Key<BuildingKind> building)
    {
        if (_view?.Families.FirstOrDefault(family => family.Signs.Any(sign => sign.Building == building)) is { } family) _shelf.GoTo(family.Family);
    }

    public Rect2? SignAt(Key<BuildingKind> building) => Visible ? _shelf.At(building) : null;
}
