using Godot;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Game.Fort;

/// <summary>The people of the fort for whoever lifts them out of it and puts them down again. All places are the page's.</summary>
public sealed partial class FortStage
{
    /// <summary>The people themselves are seen. Not while cards stand in their place.</summary>
    public bool HasPeople
    {
        get;
        set
        {
            field = value;
            ShowPeople();
        }
    } = true;

    /// <summary>Whom the player holds.</summary>
    public Id<Unit>? InHand { set => _walks.InHand = value; }

    /// <summary>The next time the fort is another one they stand at their place at once.</summary>
    public void PutDown(Id<Unit> unit) => _walks.PutDown = unit;

    public void Cheer(Id<Unit> unit) => _walks.Cheer(unit);

    internal FortPerson? PersonAt(Vector2 at) => HasPeople ? _picture?.People?.At(InFort(at)) : null;

    /// <summary>Where they stand, and how long a centimetre is there.</summary>
    public (Vector2 Feet, float Centimetre)? PlaceOf(Id<Unit> unit) =>
        _picture?.People?.PlaceOf(unit) is var (feet, centimetre) ? (OnPage(feet), centimetre * _camera.Scale) : null;

    /// <summary>Whose room that is. One without a building has none.</summary>
    internal FortRoom? RoomAt(Vector2 at)
    {
        Vector2 there = InFort(at);
        return Layout?.Rooms.FirstOrDefault(room => room.Frame.HasPoint(there));
    }

    /// <summary>A part of the fort as it lies on the page now.</summary>
    internal Rect2 OnPage(Rect2 part) => new(OnPage(part.Position), part.Size * _camera.Scale);

    /// <summary>The camera goes so far, in points of the page.</summary>
    public void Drift(Vector2 by)
    {
        if (_picture is null) return;
        _isMoved = true;
        Move(_camera with { Middle = _camera.Middle + by / _camera.Scale });
    }

    private Vector2 InFort(Vector2 at) => Seen.Position + at / _camera.Scale;

    private void ShowPeople()
    {
        if (_picture?.People is not { } people) return;
        (people.Visible, people.OnTheWay.Visible) = (HasPeople, HasPeople);
    }
}
