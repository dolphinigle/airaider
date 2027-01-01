using Godot;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The rooms at their places in the fort; what is in them is <see cref="Furnishing"/>'s.</summary>
public sealed partial class FortLayout
{
    private const float HalfStair = .15f;

    /// <summary>How long a centimetre is on the walkways and the stairs.</summary>
    public const float OnTheWay = Furnishing.UsualCentimetre;

    /// <summary>What the walls and floors leave free of a place.</summary>
    public static Rect2 FrameOf(Spot where) => new(where.Column * Column + Wall / 2, FloorOf(where.Floor) - RoomHigh, RoomWide, RoomHigh);

    /// <summary>The line on which one walks along a storey, before the walls and behind the railing.</summary>
    public static float WayOf(int storey) => FloorOf(storey) + 4;

    /// <summary>Whether people like them look in there on a break.</summary>
    public bool ComesBy(Spot where, Standing standing) => _rooms.Any(room => room.Room.Where == where && room.Room.ComeBy.Contains(standing));

    private void Room(RoomView room, Furnishing furnishing)
    {
        Rect2 frame = FrameOf(room.Where);
        Furnished inside = furnishing.Of(room, _view.Season, frame, FreeOfStairs(room.Where));
        if (inside.Free is { } free) _free.Add(free);
        if (inside.Thing is { } thing) _things.Add(thing);
        if (room.OnTheWall is { } onTheWall) _wallThings.Add(OnTheWall(onTheWall, room.Where));
        _people.AddRange(inside.People);
        if (inside.Picture is { } picture) _rooms.Add(new(room, picture, frame, (LampAt(room.Where) * Column - Wall / 2) / RoomWide));
    }

    /// <summary>It stands on the walkway, before the wall between two rooms.</summary>
    private FortItem OnTheWall(StandingDecoration thing, Spot leftOfIt)
    {
        Vector2 size = _decorations.SizeOf(thing.Decoration.Name), foot = new((leftOfIt.Column + 1) * Column, WayOf(leftOfIt.Floor) - 2);
        return new(Band.Walks, 0, $"decorations/{thing.Decoration}", new(foot - size * new Vector2(.5f, 1), size), thing.IsFlipped);
    }

    // Stairs stand before the walls: who is at that edge steps past them.
    private (float From, float To) FreeOfStairs(Spot place)
    {
        (float from, float to) = (0, 1);
        foreach (Flight stair in _stairs.Where(stair => stair.Storey == place.Floor))
        {
            float along = stair.Along - place.Column, left = Share(along - HalfStair), right = Share(along + HalfStair);
            if (right <= 0 || left >= 1) continue;
            if (left > 1 - right) to = Math.Min(to, left);
            else from = Math.Max(from, right);
        }
        return (from, to);

        static float Share(float along) => (along * Column - Wall / 2) / RoomWide;
    }
}

/// <summary>A flight of stairs from one storey up to the next. By turns they rise to the right and to the left.</summary>
/// <param name="Along">Its middle, in columns from the left end.</param>
public readonly record struct Flight(int Storey, float Along)
{
    // Where the lowest and the highest step are on the drawings, from their middle.
    private const float Reach = 170;

    public bool RisesRight => Storey % 2 == 0;
    public Vector2 Bottom => new(Along * FortLayout.Column + (RisesRight ? -Reach : Reach), FortLayout.WayOf(Storey));
    public Vector2 Top => new(Along * FortLayout.Column + (RisesRight ? Reach : -Reach), FortLayout.WayOf(Storey + 1));
}
