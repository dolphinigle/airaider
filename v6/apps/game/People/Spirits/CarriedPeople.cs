using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People.Spirits;

/// <summary>Somebody whom too little Morale or Terror holds back: how much they have, and how much they need.</summary>
internal sealed partial class HeldRow : Pressable
{
    private const float High = 78, Side = 68;
    private readonly CarriedView _of;
    private readonly Color _ink;
    private bool _isLaid;

    public HeldRow(KitTools kit, CarriedView of, Color ink, float wide, Action opens) : base(kit, opens) => (_of, _ink, Size, CustomMinimumSize) = (of, ink, new(wide, High), new(wide, High));

    public override void _EnterTree()
    {
        if (_isLaid) return;
        _isLaid = true;
        AddChild(new PictureBox(Kit, $"people/{_of.Who.Look}/face-1", fills: true) { Position = new(4, 4), Size = new(Side, Side) });
        Printing print = new();
        AddChild(print);
        float left = Side + 16, wide = Size.X - left - 12;
        print.Disc($"{_of.Who.Level}", new(18, Side - 8), 14);
        print.Text(_of.Who.Name, new(left, 4, wide - 130, 34), 24, Colours.Ink);
        print.Text($"{Numbers.Rounded(_of.Has)}/{Numbers.Rounded(_of.Needs)}", new(Size.X - 140, 4, 128, 34), 24, Colours.Bad, align: HorizontalAlignment.Right);
        print.Ruler(new(left, 44, wide, 18), _of.Needs > Amount.Zero ? (_of.Has / _of.Needs).AsShare() : Share.All, _ink);
    }

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) Framed.Card(this, new(Vector2.Zero, Size), Colours.PickedCard, Colours.Low);
        DrawRect(new(2, 2, Side + 4, Side + 4), Colours.Bad);
        DrawFocus(new Rect2(Vector2.Zero, Size).Grow(-3));
    }
}

/// <summary>A line of faces with what each of them has. They are made when the line first comes into sight.</summary>
internal sealed partial class FaceLine(KitTools kit, CarriedView[] people, Action<PersonView> opens) : Control
{
    public const int InARow = 6;
    public const float High = 112;

    public override void _EnterTree()
    {
        if (GetChildCount() > 0) return;
        MouseFilter = MouseFilterEnum.Pass;
        foreach ((int at, CarriedView one) in people.Index()) AddChild(new CarriedFace(kit, one, () => opens(one.Who)) { Position = new(at * Size.X / InARow, 0) });
    }

    private sealed partial class CarriedFace : Pressable
    {
        private const float Side = 74;
        private readonly CarriedView _of;

        public CarriedFace(KitTools kit, CarriedView of, Action opens) : base(kit, opens)
        {
            (_of, CustomMinimumSize, Size) = (of, new(Side, High - 6), new(Side, High - 6));
            Tip = new(Line.Of("kit/name", ("name", of.Who.Name)));
            AddChild(new PictureBox(kit, $"people/{of.Who.Look}/face-1", fills: true) { Position = new(3, 3), Size = new(Side - 6, Side - 6) });
        }

        public override void _Ready()
        {
            Printing print = new();
            AddChild(print);
            print.Disc($"{_of.Who.Level}", new(15, 15), 13);
            print.Text(Numbers.Rounded(_of.Has), new(0, Side, Side, 28), 20, Colours.Ink, align: HorizontalAlignment.Center);
        }

        public override void _Draw()
        {
            DrawRect(new(0, 0, Side, Side), State is PressState.Under or PressState.Pressed ? Colours.Picked : Colours.Ink);
            DrawFocus(new Rect2(0, 0, Side, Side).Grow(-2));
        }
    }
}
