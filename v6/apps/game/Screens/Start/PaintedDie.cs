using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens.Start;

/// <summary>A die that is part of the painted page: only the light on it under the pointer is ours.</summary>
internal sealed partial class PaintedDie : Pressable
{
    public PaintedDie(KitTools kit, Line name, Action does) : base(kit, does) => Tip = new(name);

    protected override string PressSound => "toggle";

    public override void _Draw()
    {
        if (State is PressState.Under or PressState.Pressed) DrawStyleBox(PaintedPlate.Light(State == PressState.Under ? .2f : .1f), new Rect2(Vector2.Zero, Size).Grow(-10));
        DrawFocus(new(Vector2.Zero, Size));
    }
}
