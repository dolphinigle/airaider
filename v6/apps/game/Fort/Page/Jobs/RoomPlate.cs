using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Jobs;

/// <summary>What the Jobs layer shows of one building: at the top left of its room the plate with tier, sign, name and its one number; on its floor the workers and the free places.</summary>
internal sealed partial class RoomPlate : Control
{
    private const float High = 32, Banner = 26, Sign = 28, Gap = 5, LeastForName = 150, LeastForPlate = 92, CardsHigh = .5f, HighestCard = 104, LowestCard = 34, AboveFloor = .05f;
    private readonly Control _plate = new() { MouseFilter = MouseFilterEnum.Ignore };
    private readonly Words _name;
    private readonly PlateNumberPart? _number;
    private readonly List<SeatCard> _seats = [];
    private readonly Color _ground;
    private bool _isAsked;
    private Rect2 _room;

    public RoomPlate(KitTools kit, BuildingPlateView view)
    {
        (View, MouseFilter) = (view, MouseFilterEnum.Ignore);
        _ground = view.Number?.IsShort == true ? Colours.Bad with { A = .95f } : Colours.Plate;
        _plate.Draw += DrawPlate;
        AddChild(_plate);
        Icon sign = new(kit, Signs.Of(view.Building), null) { CustomMinimumSize = Vector2.Zero, Position = new(Banner + 3, 2), Size = new(Sign, Sign) };
        _name = new(kit, view.Name, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true };
        _plate.AddChild(new TierBanner(view.Tier, Banner - 3) { Position = new(3, 0) });
        _plate.AddChild(sign);
        _plate.AddChild(_name);
        if (view.Number is { } number) _plate.AddChild(_number = new(kit, number));
        foreach (SeatView seat in view.Seats)
        {
            SeatCard card = new(kit, seat);
            _seats.Add(card);
            AddChild(card);
        }
    }

    public BuildingPlateView View { get; }

    /// <summary>What it thinks of the one who is held: its number makes room for what they would add.</summary>
    public PlaceSays? Says
    {
        set
        {
            _isAsked = value is not null;
            _plate.QueueRedraw();
            _number?.Gain = value is { Welcome: Welcome.Good or Welcome.Best } ? value.Gain : null;
            Modulate = value is { Welcome: Welcome.Refused } ? new(.62f, .62f, .62f) : Colors.White;
            if (_room.Size.X > 0) Lie(_room);
        }
    }

    public PersonView? WorkerAt(Vector2 at) => Visible ? _seats.Find(seat => seat.Visible && new Rect2(seat.Position, SeatCard.Whole * seat.Scale).HasPoint(at))?.View.Who : null;

    public Vector2? PlaceOf(Id<Unit> unit) => Visible && _seats.Find(seat => seat.View.Who?.Unit == unit) is { } seat ? seat.Position + SeatCard.Whole * seat.Scale / 2 : null;

    /// <param name="room">Where its room is on the page now.</param>
    public void Lie(Rect2 room)
    {
        _room = room;
        float left = Banner + Sign + 3 + Gap, number = _number is null ? 0 : _number.Wide + Gap, most = room.Size.X - 8;
        _plate.Visible = room.Size.X >= LeastForPlate;
        _name.Visible = room.Size.X >= LeastForName;
        float name = _name.Visible ? Math.Min(most - left - number - 6, Words.WidthOf(_name.Text, TextSize.Small, Weight.Bold)) : 0;
        (_name.Position, _name.Size) = (new(left, 0), new(name, High));
        _number?.Position = new(left + name + (name > 0 ? Gap : 0), 0);
        (_plate.Position, _plate.Size) = ((room.Position + new Vector2(4, 3)).Round(), new(left + name + (name > 0 ? Gap : 0) + number + 2, High));

        float high = Math.Clamp(room.Size.Y * CardsHigh, LowestCard, HighestCard), scale = high / SeatCard.Whole.Y, step = Math.Min(SeatCard.Whole.X * scale + 5, (most + 5) / Math.Max(1, _seats.Count));
        float first = room.GetCenter().X - (step * _seats.Count - 5) / 2;
        for (int at = 0; at < _seats.Count; at++)
            (_seats[at].Position, _seats[at].Scale) = (new Vector2(first + at * step, room.End.Y - room.Size.Y * AboveFloor - high).Round(), new(scale, scale));
    }

    private void DrawPlate()
    {
        Rect2 box = new(Vector2.Zero, _plate.Size);
        _plate.DrawRect(box, _isAsked ? Colours.Plate : _ground);
        _plate.DrawRect(box, Colours.Gilt, false, 1.5f);
    }

    /// <summary>Its one number with the sign of what it is of; while somebody is held, what they would add.</summary>
    private sealed partial class PlateNumberPart : Control
    {
        private const float Picture = 22;
        private readonly PlateNumber _number;
        private readonly Icon? _sign;
        private readonly Words _says;

        public PlateNumberPart(KitTools kit, PlateNumber number)
        {
            (_number, MouseFilter) = (number, MouseFilterEnum.Ignore);
            string? sign = number.Kind switch { PlateKind.Prestige => "prestige", PlateKind.Spirits => "morale", PlateKind.Control => "control", PlateKind.Output => "work", _ => null };
            if (sign is not null) AddChild(_sign = new(kit, Signs.Numbers + sign, null) { CustomMinimumSize = Vector2.Zero, Position = new(0, (High - Picture) / 2), Size = new(Picture, Picture) });
            AddChild(_says = new(Numbers.Rounded(number.HowMuch), TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark });
            Lay();
        }

        public float Wide { get; private set; }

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
            DrawColoredPolygon([middle + new Vector2(-Half, -tip * .8f), middle + new Vector2(Half, -tip * .8f), middle + new Vector2(0, tip)], isLess ? Colours.Card : Colours.GoodOnDark);
        }

        private void Lay()
        {
            Amount shown = Gain ?? (_number.Kind == PlateKind.Goods && _number.HowMuch < Amount.Zero ? -_number.HowMuch : _number.HowMuch);
            _sign?.Visible = Gain is null;
            _says.Text = Gain is null ? Numbers.Rounded(shown) : Numbers.Change(shown);
            _says.Ink = Gain is null ? Colours.OnDark : Gain < Amount.Zero ? Colours.BadOnDark : Colours.GoodOnDark;
            float left = Gain is not null ? 0 : _sign is not null ? Picture + 3 : 18, wide = Words.WidthOf(_says.Text, TextSize.Plain, Weight.Heavy);
            (_says.Position, _says.Size) = (new(left, 0), new(wide, High));
            (Wide, Size) = (left + wide, new(left + wide, High));
            QueueRedraw();
        }
    }
}
