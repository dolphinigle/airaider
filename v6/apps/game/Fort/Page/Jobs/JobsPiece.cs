using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Fort.Page.OnRooms;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Jobs;

/// <summary>What the Jobs layer shows of one building: its plate with its one number, and on its floor the workers and the free places.</summary>
internal sealed partial class JobsPiece : RoomPiece<BuildingPlateView>
{
    private readonly RoomPlate _plate;
    private readonly PlateNumberPart? _number;
    private readonly List<SeatCard> _seats = [];
    private Rect2 _room;

    public JobsPiece(KitTools kit, BuildingPlateView view) : base(view, view.Building, view.Where)
    {
        _number = view.Number is { } number ? new(kit, number) : null;
        AddChild(_plate = new(kit, view.Building, view.Name, view.Tier, _number, isBad: view.Number?.IsShort == true, view.IsAuto));
        foreach (SeatView seat in view.Seats)
        {
            SeatCard card = new(kit, seat);
            _seats.Add(card);
            AddChild(card);
        }
    }

    /// <summary>What it thinks of the one who is held: its number makes room for what they would add.</summary>
    public PlaceSays? Says
    {
        private get;
        set
        {
            if (field == value) return;
            field = value;
            _plate.IsAsked = value is not null;
            _number?.Gain = value is { Welcome: Welcome.Good or Welcome.Best } ? value.Gain : null;
            Modulate = value is { Welcome: Welcome.Refused } ? new(.62f, .62f, .62f) : Colors.White;
            if (_room.Size.X > 0) Lie(_room);
        }
    }

    public PersonView? WorkerAt(Vector2 at) => Visible ? _seats.Find(seat => OnTheFloor.BoxOf(seat).HasPoint(at))?.View.Who : null;

    public Vector2? PlaceOf(Id<Unit> unit) => Visible && _seats.Find(seat => seat.View.Who?.Unit == unit) is { } seat ? OnTheFloor.BoxOf(seat).GetCenter() : null;

    public override void Lie(Rect2 room)
    {
        _room = room;
        _plate.Lie(room);
        OnTheFloor.Lay(_seats, SeatCard.Whole, room);
    }
}

/// <summary>The one number of a building with the sign of what it is of; while somebody is held, what they would add.</summary>
internal sealed partial class PlateNumberPart : PlateEnd
{
    private const float Picture = 22;
    private readonly PlateNumber _number;
    private readonly Icon? _sign;
    private readonly Words _says;
    private readonly Color _ink, _more, _less;

    /// <param name="isOnPaper">Otherwise it stands on something dark.</param>
    public PlateNumberPart(KitTools kit, PlateNumber number, bool isOnPaper = false)
    {
        (_number, MouseFilter) = (number, MouseFilterEnum.Ignore);
        (_ink, _more, _less) = isOnPaper ? (Colours.Ink, Colours.Good, Colours.Bad) : (Colours.OnDark, Colours.GoodOnDark, Colours.BadOnDark);
        string? sign = number.Kind switch { PlateKind.Prestige => "prestige", PlateKind.Spirits => "morale", PlateKind.Control => "control", PlateKind.Output => "work", _ => null };
        if (sign is not null) AddChild(_sign = new(kit, Signs.Numbers + sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(0, (High - Picture) / 2), Size = new(Picture, Picture) });
        AddChild(_says = new(Numbers.Rounded(number.HowMuch), TextSize.Plain, Weight.Heavy));
        Lay();
    }

    public Amount? Gain
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            Lay();
        }
    }

    public override void _Draw()
    {
        if (Gain is not null || _number.Kind != PlateKind.Goods || _number.HowMuch == Amount.Zero) return;
        bool isLess = _number.HowMuch < Amount.Zero;
        const float Half = 6;
        Vector2 middle = new(8, High / 2);
        float tip = isLess ? Half : -Half;
        DrawColoredPolygon([middle + new Vector2(-Half, -tip * .8f), middle + new Vector2(Half, -tip * .8f), middle + new Vector2(0, tip)], isLess ? _number.IsShort ? Colours.Card : _less : _more);
    }

    private void Lay()
    {
        Amount shown = Gain ?? (_number.Kind == PlateKind.Goods && _number.HowMuch < Amount.Zero ? -_number.HowMuch : _number.HowMuch);
        _sign?.Visible = Gain is null;
        _says.Text = Gain is null ? Numbers.Rounded(shown) : Numbers.Change(shown);
        _says.Ink = Gain is null ? _number.IsShort ? Colours.OnDark : _ink : Gain < Amount.Zero ? _less : _more;
        float left = Gain is not null ? 0 : _sign is not null ? Picture + 3 : 18, wide = Words.WidthOf(_says.Text, TextSize.Plain, Weight.Heavy);
        (_says.Position, _says.Size) = (new(left, 0), new(wide, High));
        (Wide, Size) = (left + wide, new(left + wide, High));
        QueueRedraw();
    }
}
