using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.NewGame;
using Misfits.Views;

namespace Misfits.Game.Screens.Start;

/// <summary>What of the flag is dyed.</summary>
internal enum FlagPot { Cloth, Pattern, Emblem }

/// <summary>Three pots of dye for cloth, pattern and emblem. Pressed, one opens the sixteen colours above it; pressed again, it closes them.</summary>
internal sealed partial class FlagPots : Control
{
    private const int Columns = 8;
    private const float Each = 120, Pot = 106;
    private readonly Seq<FlagDye> _dyes;
    private readonly DyePot[] _pots;
    private readonly Dye[] _colours;
    private readonly PaintedSheet _sheet;
    private FlagPot? _open;
    private Flag? _flag;

    public FlagPots(KitTools kit, Seq<FlagDye> dyes, Action<FlagPot, Key<FlagColour>> dips)
    {
        (_dyes, MouseFilter) = (dyes, MouseFilterEnum.Ignore);
        _pots = [.. new[] { Line.Of("start/cloth"), Line.Of("start/pattern"), Line.Of("start/emblem") }.Select((name, at) => new DyePot(kit, name, () => Open((FlagPot)at)))];
        foreach ((int at, DyePot pot) in _pots.Index())
        {
            Rect2 place = PaintedPage.At(6 + at * Each, 0, Pot, Pot);
            (pot.Position, pot.Size) = (place.Position, place.Size);
            AddChild(pot);
        }
        // It takes the presses beside its colours, so that none goes to what lies under it.
        AddChild(_sheet = PaintedSheet.Plain());
        _sheet.Visible = false;
        _colours = [.. dyes.Select((dye, at) => _sheet.Put(new Dye(kit, dye, () => dips(_open!.Value, dye.Key)), PaintedPage.At(at % Columns * 58 + 3, at / Columns * 42 - 3, 50, 38)))];
    }

    public void Show(Flag flag)
    {
        _flag = flag;
        Key<FlagColour>[] now = [flag.Cloth, flag.Second, flag.EmblemColour];
        foreach ((int at, DyePot pot) in _pots.Index()) pot.Show(new(_dyes.Single(dye => dye.Key == now[at]).Code), _open == (FlagPot)at);
        _sheet.Visible = _open is not null;
        if (_open is not { } open) return;
        Rect2 place = PaintedPage.At(-40 + (int)open * 60, -134, 516, 130);
        (_sheet.Position, _sheet.Size) = (place.Position, place.Size);
        foreach (Dye colour in _colours) colour.IsOn = colour.Of == now[(int)open];
    }

    private void Open(FlagPot pot)
    {
        _open = _open == pot ? null : pot;
        Show(_flag!);
    }

    private sealed partial class DyePot : Pressable
    {
        /// <summary>Where the dye is in the pot, in shares of it.</summary>
        private static readonly Rect2 DyeIn = new(.123f, .04f, .754f, .5f);
        private readonly Words _name;
        private Color _dye;
        private bool _isOpen;

        public DyePot(KitTools kit, Line name, Action does) : base(kit, does)
        {
            TextureFilter = TextureFilterEnum.LinearWithMipmaps;
            AddChild(_name = new(kit, name, TextSize.Plain, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true, Ink = Colours.OnDark, Glow = Colours.Dark });
            this.LaysOut(() => (_name.Position, _name.Size) = (new(-4, Size.Y * .5f), new(Size.X + 8, 30)));
        }

        protected override string PressSound => "toggle";

        public void Show(Color dye, bool isOpen)
        {
            (_dye, _isOpen) = (dye, isOpen);
            QueueRedraw();
        }

        public override void _Draw()
        {
            Color light = _isOpen ? PaintedSign.LightOf(PressState.Under) : PaintedSign.LightOf(State);
            if (_isOpen) DrawStyleBox(PaintedPlate.Light(.55f), new Rect2(Vector2.Zero, Size).Grow(-8));
            DrawTextureRect(Printed.Of("company/pot"), new(Vector2.Zero, Size), false, light);
            // The dye is painted white, with its light and its ripples.
            DrawTextureRect(Printed.Of("company/pot-dye"), new(DyeIn.Position * Size, DyeIn.Size * Size), false, _dye * light);
            DrawFocus(new(Vector2.Zero, Size));
        }
    }

    private sealed partial class Dye(KitTools kit, FlagDye dye, Action does) : Pressable(kit, does)
    {
        private readonly Color _colour = new(dye.Code);

        public Key<FlagColour> Of => dye.Key;
        public bool IsOn { get; set { field = value; QueueRedraw(); } }

        protected override string PressSound => "toggle";

        public override void _Ready() => Tip = new(dye.Name);

        public override void _Draw()
        {
            Rect2 box = new(Vector2.Zero, Size);
            if (IsOn) DrawRect(box.Grow(4), Colours.Picked);
            DrawRect(box, Colours.Ink);
            DrawRect(box.Grow(-3), State is PressState.Under or PressState.Pressed ? _colour.Lightened(.15f) : _colour);
            DrawFocus(box);
        }
    }
}
