using Godot;

namespace Misfits.Game.Kit;

internal static class Laying
{
    /// <summary>Lays what is inside it whenever it has another size, and once when it comes: a size set before that is told to nobody.</summary>
    public static void LaysOut(this Control of, Action lay)
    {
        of.Resized += lay;
        of.Ready += lay;
    }
}
