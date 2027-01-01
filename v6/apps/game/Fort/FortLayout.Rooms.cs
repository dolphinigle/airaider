using Godot;
using Misfits.Fort;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The rooms, who has a place in them, and the decorations.</summary>
public sealed partial class FortLayout
{
    /// <summary>What a room's picture has beyond the frame on each side; it lies behind the walls and floors.</summary>
    private static readonly Vector2 Beyond = new(48, 27);
    /// <summary>Where a decoration stands in a place without a building.</summary>
    private static readonly Stand Bare = new(29, 78, 90, IsMirrored: false);
    private const float Tallest = 190, ShareInFort = .9f, NearEdge = 11, UsualTall = 78, HalfStair = .15f, Whole = 100;

    /// <summary>As wide as anybody, to find out where a visitor stands.</summary>
    private static readonly ResidentView Nobody = new(default, Standing.Merc, new("northerner-man/smithing-1"), Doing.Waits, new(null, Loudness.Normal, null, null));

    /// <summary>How long a centimetre is on the walkways and the stairs.</summary>
    public const float OnTheWay = ShareInFort * UsualTall / Whole * RoomHigh / Tallest;

    /// <summary>What the walls and floors leave free of a place.</summary>
    public static Rect2 FrameOf(Spot where) => new(where.Column * Column + Wall / 2, FloorOf(where.Floor) - RoomHigh, RoomWide, RoomHigh);

    public static Rect2 PictureOf(Rect2 frame) => new(frame.Position - Beyond, frame.Size + Beyond * 2);

    /// <summary>The line on which one walks along a storey, before the walls and behind the railing.</summary>
    public static float WayOf(int storey) => FloorOf(storey) + 4;

    /// <summary>Whether people like them look in there on a break.</summary>
    public bool ComesBy(Spot where, Standing standing) => _rooms.Any(room => room.Room.Where == where && room.Room.ComeBy.Contains(standing));

    private void Room(RoomView room, RoomPictures pictures, Figures figures)
    {
        Rect2 frame = FrameOf(room.Where);
        List<FortPerson> people = [];
        RoomPicture? picture = null;
        if (room.Building is { } building)
        {
            picture = pictures.Of(building, room.Tier, room.Where.Floor < 0, _view.Season);
            foreach ((ResidentView person, Stand stand) in room.People.Where(person => person.Behind is null).Zip(picture.People)) people.Add(Person(person, room.Where, stand, frame, figures));
            foreach (Stand stand in picture.People.Skip(people.Count).Take(1)) _free.Add(Person(Nobody, room.Where, stand, frame, figures));
            // Further keepers stand right behind a thrall.
            foreach (ResidentView keeper in room.People)
                if (people.Find(one => one.Who.Unit == keeper.Behind) is { } thrall)
                    people.Add(thrall with { Who = keeper, Feet = thrall.Feet + new Vector2(thrall.IsMirrored ? 62 : -62, -16) * thrall.Centimetre / OnTheWay });
        }
        if (room.Decoration is { } thing) _things.Add(Decoration(thing, picture?.Decoration ?? Bare, frame, [.. people.Select(person => figures.Of(new(person.Who.Look.Name, "idle")) is { } pose ? new Rect2(person.Feet - new Vector2(pose.SizeAt(person.Centimetre).X / 2, 0), pose.SizeAt(person.Centimetre)) : default)]));
        if (room.OnTheWall is { } onTheWall) _wallThings.Add(OnTheWall(onTheWall, room.Where));
        // Who stands further back is drawn first.
        _people.AddRange(people.OrderBy(person => person.Feet.Y));
        if (picture is not null) _rooms.Add(new(room, picture, frame, (LampAt(room.Where) * Column - Wall / 2) / RoomWide));
    }

    private FortPerson Person(ResidentView person, Spot where, Stand stand, Rect2 frame, Figures figures)
    {
        (float from, float to) = FreeOfStairs(where);
        float centimetre = ShareInFort * stand.Tall / Whole * RoomHigh / Tallest, half = figures.Of(new(person.Look.Name, "idle")).SizeAt(centimetre).X / 2 / RoomWide * Whole;
        // Who stands at the edge stands close to it, however wide they are.
        float at = stand.X <= NearEdge ? half + .5f : stand.X >= Whole - NearEdge ? Whole - .5f - half : stand.X;
        // A stair in the middle of a room takes so much of it that everybody moves together.
        const float Roomy = 80;
        if (to - from < Roomy) at = from + at / Whole * (to - from);
        at = Math.Max(from + half * .85f, Math.Min(to - half * .85f, at));
        return new(person, where, On(frame, at, stand.Down), centimetre, stand.IsMirrored);
    }

    private FortItem Decoration(StandingDecoration thing, Stand stand, Rect2 frame, IReadOnlyList<Rect2> people)
    {
        Vector2 size = _decorations.SizeOf(thing.Decoration.Name) * stand.Tall / UsualTall, foot = On(frame, stand.X, stand.Down);
        foreach (Rect2 person in people.Take(2))
        {
            float apart = (person.Size.X + size.X) * .4f, middle = person.GetCenter().X;
            if (Math.Abs(middle - foot.X) < apart) foot.X = middle + (foot.X > frame.GetCenter().X ? -1 : 1) * apart;
        }
        return new(Band.People, 0, $"decorations/{thing.Decoration}", new(foot - size * new Vector2(.5f, 1), size), stand.IsMirrored != thing.IsFlipped);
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
        (float from, float to) = (0, Whole);
        foreach (Flight stair in _stairs.Where(stair => stair.Storey == place.Floor))
        {
            float along = stair.Along - place.Column, left = Share(along - HalfStair), right = Share(along + HalfStair);
            if (right <= 0 || left >= Whole) continue;
            if (left > Whole - right) to = Math.Min(to, left);
            else from = Math.Max(from, right);
        }
        return (from, to);

        static float Share(float along) => (along * Column - Wall / 2) / RoomWide * Whole;
    }

    private static Vector2 On(Rect2 frame, float x, float y) => frame.Position + frame.Size * new Vector2(x, y) / Whole;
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
