using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fort.Page.Stall;

/// <summary>The board of End Week on its chains, and it says that nobody sells anything now.</summary>
internal sealed partial class ClosedSign : Control
{
    public const float Wide = 256;
    private const float Down = 40;
    private readonly WoodenBoard _board;

    public ClosedSign(KitTools kit)
    {
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        AddChild(_board = new(kit, Line.Of("market/closed"), () => { }, Wide) { MouseFilter = MouseFilterEnum.Ignore, FocusMode = FocusModeEnum.None, Position = new(0, Down) });
        _board.Size = _board.CustomMinimumSize;
    }

    public override void _Draw() => Chains.Draw(this, new(_board.Position, _board.Size), from: 0);
}
