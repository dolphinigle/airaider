using Misfits.Fight;

namespace Misfits.Game.Battle;

internal enum ShownPart
{
    /// <summary>Somebody draws back to strike.</summary>
    Begins,
    /// <summary>The weapon swings, the shot leaves the hand.</summary>
    Leaves,
    /// <summary>It lands on one of those struck. What strikes nobody lands once.</summary>
    Lands,
    /// <summary>Whoever struck stands where they stood.</summary>
    Ends,
}

/// <summary>A moment of a fight, as it is seen. Whoever counts by it or makes a sound of it does so at the very moment of the picture.</summary>
/// <param name="Number">Which of those struck it lands on.</param>
internal readonly record struct Shown(ShownPart Part, Blow Blow, int Number = 0);
