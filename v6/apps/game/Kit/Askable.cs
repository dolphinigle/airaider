using Godot;
using Misfits.Core;
using Misfits.Units;

namespace Misfits.Game.Kit;

/// <summary>What opens a popup without being a button: a sign, a face, somebody in a picture (point 4369). The right mouse button does it everywhere; the left one does what the thing it stands on does.</summary>
internal static class Askable
{
    /// <param name="onLeft">It stands on nothing that can be pressed, so the left button opens it, too.</param>
    public static T Opens<T>(this T on, KitTools kit, Action opens, bool onLeft = false) where T : Control
    {
        if (on.MouseFilter == Control.MouseFilterEnum.Ignore) on.MouseFilter = Control.MouseFilterEnum.Pass;
        if (onLeft) on.MouseDefaultCursorShape = Control.CursorShape.PointingHand;
        on.GuiInput += happened =>
        {
            if (happened is not InputEventMouseButton { Pressed: true } button || button.ButtonIndex != MouseButton.Right && !(onLeft && button.ButtonIndex == MouseButton.Left)) return;
            on.AcceptEvent();
            kit.Sound("click");
            opens();
        };
        return on;
    }

    /// <summary>Somebody's own page.</summary>
    public static T Meets<T>(this T on, KitTools kit, Id<Unit> who, bool onLeft = false) where T : Control => on.Opens(kit, () => kit.Meets(who), onLeft);
}
