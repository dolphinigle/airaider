using Godot;
using Misfits.Core;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Something on a building's sheet that an upgrade has put there. It is shown once to each company (D-1103 point 4577).</summary>
/// <param name="Name">It stays the same: by it a company knows what it has seen.</param>
/// <param name="Parts">All it consists of.</param>
internal sealed record Opening(string Name, Line Says, IReadOnlyList<Control> Parts)
{
    /// <summary>On the whole screen. None: it isn't seen now.</summary>
    public Rect2? Where => Parts.Count > 0 && Parts.All(part => GodotObject.IsInstanceValid(part) && part.IsVisibleInTree())
        ? Parts.Select(part => part.GetGlobalRect()).Aggregate((all, one) => all.Merge(one)) : null;
}
