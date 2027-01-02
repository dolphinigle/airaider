using Godot;
using Misfits.Game.Kit;

namespace Misfits.Game.Goals;

/// <summary>Red wax with a tick in it: done.</summary>
internal sealed partial class WaxSeal : Control
{
    public WaxSeal() => (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

    public override void _Draw()
    {
        DrawTextureRect(Printed.Of("wax-pale"), new(Vector2.Zero, Size), false, Colours.Stamp.Lightened(.18f));
        Drawn.Of("tick").Stamp(this, new Rect2(Vector2.Zero, Size).Grow(-Size.X * .27f), Colours.Card);
    }
}
