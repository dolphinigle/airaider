using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What of the flag is dyed.</summary>
internal enum FlagPot { Cloth, Pattern, Emblem }

/// <summary>Three pots of dye for cloth, pattern and emblem; beside them the sixteen colours for the one that is open.</summary>
internal sealed partial class FlagPots : Control
{
    private const float PotWide = 78, Gap = 5;
    private const int Columns = 8;
    private readonly Seq<FlagDye> _dyes;
    private readonly Dye[] _pots;
    private readonly Dye[] _colours;
    private FlagPot _open;
    private Flag? _flag;

    public FlagPots(KitTools kit, Seq<FlagDye> dyes, Vector2 size, Action<FlagPot, Key<FlagColour>> dips)
    {
        (_dyes, Size, MouseFilter) = (dyes, size, MouseFilterEnum.Ignore);
        _pots = [.. new[] { Line.Of("start/cloth"), Line.Of("start/pattern"), Line.Of("start/emblem") }.Select((name, at) => new Dye(kit, name, hasName: true, () => Open((FlagPot)at)) { Position = new(at * (PotWide + Gap), 0), Size = new(PotWide, size.Y) })];
        float from = 3 * (PotWide + Gap) + 8, side = (size.X - from - (Columns - 1) * Gap) / Columns, top = (size.Y - 2 * side - Gap) / 2;
        _colours = [.. dyes.Select((dye, at) => new Dye(kit, dye.Name, hasName: false, () => dips(_open, dye.Key)) { Position = new(from + at % Columns * (side + Gap), top + at / Columns * (side + Gap)), Size = new(side, side), Colour = new(dye.Code) })];
        foreach (Dye each in _pots.Concat(_colours)) AddChild(each);
    }

    public void Show(Flag flag)
    {
        _flag = flag;
        Key<FlagColour>[] now = [flag.Cloth, flag.Second, flag.EmblemColour];
        for (int i = 0; i < _pots.Length; i++) (_pots[i].Colour, _pots[i].IsOn) = (new(_dyes.Single(dye => dye.Key == now[i]).Code), i == (int)_open);
        for (int i = 0; i < _colours.Length; i++) _colours[i].IsOn = _dyes[i].Key == now[(int)_open];
    }

    private void Open(FlagPot pot)
    {
        _open = pot;
        Show(_flag!);
    }

    /// <summary>A round of colour, with its name below if it has one.</summary>
    private sealed partial class Dye : Pressable
    {
        private const float NameHigh = 26;
        private readonly Words? _name;

        public Dye(KitTools kit, Line name, bool hasName, Action does) : base(kit, does)
        {
            if (hasName) AddChild(_name = new(kit, name, TextSize.Small, Weight.Bold) { Align = HorizontalAlignment.Center, GivesWay = true });
            else Tip = new(name);
        }

        public Color Colour { get; set { field = value; QueueRedraw(); } }
        public bool IsOn { get; set { field = value; QueueRedraw(); } }

        protected override string PressSound => "toggle";

        public override void _Ready()
        {
            if (_name is not null) (_name.Position, _name.Size) = (new(0, Size.Y - NameHigh - 4), new(Size.X, NameHigh));
        }

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            if (IsOn && _name is not null) Framed.Card(this, box, Colours.PickedCard, Colours.Picked);
            float high = Size.Y - (_name is null ? 0 : NameHigh), radius = Math.Min(Size.X, high) / 2 - 5;
            Vector2 middle = new(Size.X / 2, high / 2);
            if (_name is null && IsOn) DrawCircle(middle, radius + 5, Colours.Picked, antialiased: true);
            DrawCircle(middle, radius, Colours.Ink, antialiased: true);
            DrawCircle(middle, radius - 2.5f, State is PressState.Under or PressState.Pressed ? Colour.Lightened(.15f) : Colour, antialiased: true);
            DrawFocus(box);
        }
    }
}
