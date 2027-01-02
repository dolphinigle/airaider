using Godot;
using Misfits.Core;
using Misfits.Fort;

namespace Misfits.Game.Fort.Page.Build;

internal sealed partial class Shelf
{
    /// <summary>Where the sign of this building lies on the whole screen. None: another family is open.</summary>
    public Rect2? At(Key<BuildingKind> building)
    {
        ShelfSign[] signs = [.. _signs.GetChildren().OfType<ShelfSign>().Where(sign => !sign.IsQueuedForDeletion())];
        int at = _families.FirstOrDefault(family => family.Family == Open)?.Signs.ToList().FindIndex(sign => sign.Building == building) ?? -1;
        return at >= 0 && at < signs.Length ? signs[at].GetGlobalRect() : null;
    }
}
