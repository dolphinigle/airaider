using Godot;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Screens.Start;

/// <summary>A plain sheet under things that stand on the page itself.</summary>
internal sealed partial class Paper : Control
{
    public Paper() => MouseFilter = MouseFilterEnum.Ignore;
    public override void _Draw() => DrawStyleBox(Sheet.LookOf(SheetKind.Sheet), new(Vector2.Zero, Size));
}
