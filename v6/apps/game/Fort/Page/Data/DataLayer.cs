using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page.OnRooms;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Data;

/// <summary>A room of the data view: its sign, its name and one big number.</summary>
internal sealed partial class DataPiece : RoomPiece<RoomDataView>
{
    private const float NameHigh = 30, LeastForName = 120, Most = 62, Least = 26;
    private readonly Words _name;
    private readonly Icon _sign;
    private readonly Dictionary<DataOf, Words> _numbers;

    public DataPiece(KitTools kit, RoomDataView view) : base(view, view.Building, view.Where)
    {
        AddChild(_sign = new(kit, Signs.Of(view.Building), null) { CustomMinimumSize = Vector2.Zero });
        AddChild(_name = new(kit, view.Name, TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, Align = HorizontalAlignment.Center });
        _numbers = view.Numbers.Where(number => number.Number is not null).ToDictionary(number => number.Of, number => new Words(Numbers.Rounded(number.Number!.Value), TextSize.Title, Weight.Heavy) { Ink = Colours.OnDark });
        foreach (Words number in _numbers.Values) AddChild(number);
    }

    public DataOf Shows { set { foreach ((DataOf of, Words number) in _numbers) number.Visible = of == value; } }

    public override void Lie(Rect2 room)
    {
        (Position, Size) = (room.Position, room.Size);
        _name.Visible = room.Size.X >= LeastForName;
        float down = _name.Visible ? NameHigh : 0, side = Math.Clamp((room.Size.Y - down) * .66f, Least, Most), middle = (down + room.Size.Y) / 2;
        (_name.Position, _name.Size) = (new(6, 3), new(room.Size.X - 12, NameHigh - 2));
        foreach (Words number in _numbers.Values)
        {
            float scale = side / Most, wide = Words.WidthOf(number.Text, TextSize.Title, Weight.Heavy), left = (room.Size.X - side - 6 - wide * scale) / 2;
            (number.Scale, number.Size, number.Position) = (new(scale, scale), new(wide, Most), new(left + side + 6, middle - side / 2));
        }
        Words? shown = _numbers.Values.FirstOrDefault(number => number.Visible);
        (_sign.Size, _sign.Position) = (new(side, side), new(shown is null ? (room.Size.X - side) / 2 : shown.Position.X - side - 6, middle - side / 2));
        QueueRedraw();
    }

    public override void _Draw()
    {
        if (_name.Visible) DrawRect(new(0, 0, Size.X, NameHigh), Colours.Shade with { A = .62f });
    }
}

/// <summary>The data view (point 2217): every room in one see-through colour for how well it does, with one big number. Five buttons over the fort pick what is shown.</summary>
internal sealed partial class DataLayer : RoomLayer<RoomDataView, DataPiece>
{
    private const float ButtonSide = 56, Between = 10, Edge = 9, NameHigh = 26;
    private readonly DataPicker _picker = new();
    private readonly Dictionary<DataOf, RoundButton> _buttons = [];
    private readonly Dictionary<DataOf, string> _names = [];
    private DataOf _shows = DataOf.Work;

    public DataLayer(KitTools kit, FortStage stage) : base(kit, stage)
    {
        foreach ((DataOf of, string sign, Line name) in new[]
        {
            (DataOf.Work, "work", Line.Of("fort-page/data/work")), (DataOf.Spirits, "morale", Line.Of("fort-page/data/spirits")), (DataOf.Gold, "gold", Line.Of("fort-page/data/gold")),
            (DataOf.Prestige, "prestige", Line.Of("fort-page/data/prestige")), (DataOf.Injuries, "injuries", Line.Of("fort-page/data/injuries")),
        })
        {
            RoundButton button = new(kit, Signs.Numbers + sign, name, ButtonSide, () => Pick(of)) { IsOn = of == _shows };
            _buttons.Add(of, button);
            _picker.AddChild(button);
            _names.Add(of, kit.Book.Say(name));
        }
        _picker.ZIndex = 1; // over the rooms that are made later
        AddChild(_picker);
        Pick(_shows);
    }

    /// <summary>The middle of the row of buttons, and its top.</summary>
    public Vector2 ButtonsAt
    {
        set
        {
            float wide = _buttons.Count * (ButtonSide + Between) - Between + 2 * Edge;
            (_picker.Position, _picker.Size) = (new Vector2(value.X - wide / 2, value.Y).Round(), new(wide, ButtonSide + 2 * Edge + NameHigh));
            foreach ((int at, RoundButton button) in _buttons.Values.Index()) button.Position = new(Edge + at * (ButtonSide + Between), Edge);
        }
    }

    /// <summary>What is shown.</summary>
    public void Pick(DataOf what)
    {
        _shows = what;
        _picker.Says = _names[what];
        foreach ((DataOf of, RoundButton button) in _buttons) button.IsOn = of == what;
        foreach (DataPiece piece in Pieces.Values)
        {
            piece.Shows = what;
            if (piece.Visible) piece.Lie(new(piece.Position, piece.Size));
        }
        QueueRedraw();
    }

    /// <summary>The plate under the buttons, with the name of what is shown.</summary>
    private sealed partial class DataPicker : Control
    {
        private readonly Words _says = new("", TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true };

        public DataPicker()
        {
            AddChild(_says);
            Resized += () => (_says.Position, _says.Size) = (new(Edge, Size.Y - NameHigh - 3), new(Size.X - 2 * Edge, NameHigh));
        }

        public string Says { set => _says.Text = value; }

        public override void _Draw() => Plates.Draw(this, new(Vector2.Zero, Size), isLit: false);
    }

    protected override Key<BuildingKind> BuildingOf(RoomDataView view) => view.Building;
    protected override DataPiece Made(RoomDataView view) => new(Kit, view) { Shows = _shows };

    protected override void Paint(Key<BuildingKind> building, Rect2 room)
    {
        switch (Pieces.GetValueOrDefault(building)?.View.Of(_shows).State)
        {
            case RoomState.Good: Tint(room, Colours.Good, .5f, Rim); break;
            case RoomState.Fair: Tint(room, Colours.Tier(5), .55f, Rim); break;
            case RoomState.Bad: Tint(room, Colours.Bad, .58f, Rim); break;
            case RoomState.None: Tint(room, Colours.Iron, .5f, Rim); break;
        }
    }
}
