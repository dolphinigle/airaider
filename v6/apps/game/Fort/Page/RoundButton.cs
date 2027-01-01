using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page;

/// <summary>A small round button with an icon over the painted fort: the layer switch, the filters of the cards.</summary>
internal sealed partial class RoundButton : Pressable
{
    private readonly Icon _icon;

    public RoundButton(KitTools kit, string icon, Line name, float side, Action does) : base(kit, does)
    {
        Tip = new(name);
        CustomMinimumSize = Size = new(side, side);
        AddChild(_icon = new(kit, icon, null) { CustomMinimumSize = Vector2.Zero });
        float edge = MathF.Round(side * .08f);
        (_icon.Position, _icon.Size) = (new(edge, edge), new(side - 2 * edge, side - 2 * edge));
    }

    /// <summary>It is the one that counts now.</summary>
    public bool IsOn { get; set { field = value; QueueRedraw(); } }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        // The light behind the one that is on.
        if (IsOn) DrawCircle(Size / 2, Size.X / 2 + 4, Colours.Lit with { A = .5f }, antialiased: true);
        Plates.DrawRound(this, State == PressState.Under ? box.Grow(2) : box, IsOn || State == PressState.Pressed);
        DrawFocus(box);
    }
}
