using Godot;
using Misfits.Game.Fort;

namespace Misfits.Game.People;

internal sealed record Arm(Vector2 Shoulder, Vector2 Hand);

/// <summary>Where the parts of a body are in one drawing, in the points of its box: what a movement needs (<see cref="Bend"/>).</summary>
/// <param name="Feet">The left one and the right one. None: the marks don't know it.</param>
/// <param name="Held">What is in the hands, or stands beside them.</param>
public sealed record Limbs(Vector2 Neck, Vector2 Crown, Vector2 Waist, IReadOnlyList<Vector2?> Feet, IReadOnlyList<HeldThing> Held)
{
    /// <summary>The same.</summary>
    internal IReadOnlyList<Arm?> Arms { get; init; } = [];
}
