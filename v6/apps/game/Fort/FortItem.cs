using Godot;

namespace Misfits.Game.Fort;

/// <summary>The layers of the fort, back to front (scene-art.md, "Each storey, back to front").</summary>
public enum Band { Yard, Rooms, People, RoomFronts, Front, Stairs, Walks, Rails, Ends, Lamps }

/// <summary>One drawn piece at its place.</summary>
/// <param name="Depth">Its order inside its band: walls and roofs of the front stand partly before, partly behind each other.</param>
/// <param name="Cut">What of it is seen; the rest lies behind something.</param>
public sealed record FortItem(Band Band, float Depth, string Key, Rect2 Box, bool IsFlipped = false, Rect2? Cut = null)
{
    /// <summary>What is seen of it.</summary>
    public Rect2 Seen => Cut is { } cut ? Box.Intersection(cut) : Box;
}

/// <summary>Somebody in a room.</summary>
/// <param name="Feet">Where they stand.</param>
/// <param name="Centimetre">How long a centimetre is there.</param>
public sealed record FortPerson(Pose Pose, Vector2 Feet, float Centimetre, bool IsMirrored)
{
    public Rect2 Box
    {
        get
        {
            Vector2 size = Pose.SizeAt(Centimetre);
            return new(Feet - new Vector2(size.X * (IsMirrored ? 1 - Pose.Feet.X : Pose.Feet.X), size.Y * Pose.Feet.Y), size);
        }
    }
}

/// <summary>A room with everybody in it.</summary>
/// <param name="Frame">What the walls leave free of its picture.</param>
/// <param name="Lamp">Where its lamp hangs, as a share of its width.</param>
public sealed record FortRoom(RoomView Room, RoomPicture Picture, Rect2 Frame, float Lamp, IReadOnlyList<FortPerson> People, FortItem? Decoration);

/// <summary>A light: a lamp, or a lit window.</summary>
public readonly record struct FortLight(Vector2 At, float Wide);

/// <summary>A place for the company's flag: flying from a pole, or hanging from a rod.</summary>
public readonly record struct FlagPlace(Vector2 At, float Wide, bool IsHanging, float Depth);
