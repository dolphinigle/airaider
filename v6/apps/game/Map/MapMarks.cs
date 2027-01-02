using Godot;
using Misfits.Game.Kit;

namespace Misfits.Game.Map;

/// <summary>What is marked on the world's map, on every page that shows it.</summary>
internal static class MapMarks
{
    /// <summary>Where the fort stands: a light round a pale point.</summary>
    public static void Home(CanvasItem on, Vector2 at)
    {
        on.DrawCircle(at, 26, Colours.Picked with { A = .3f }, antialiased: true);
        on.DrawCircle(at, 17, Colours.Picked with { A = .5f }, antialiased: true);
        on.DrawCircle(at, 9, Colours.Ink, antialiased: true);
        on.DrawCircle(at, 7, Colours.Card, antialiased: true);
    }

    /// <summary>A place one can choose.</summary>
    public static void Spot(CanvasItem on, Vector2 at, bool isUnder)
    {
        on.DrawCircle(at, isUnder ? 9 : 5, Colours.Ink, antialiased: true);
        on.DrawCircle(at, isUnder ? 7 : 3.5f, isUnder ? Colours.Picked : Colours.Card, antialiased: true);
    }
}
