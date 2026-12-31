using Godot;

namespace Misfits.Game.Fort;

/// <summary>The rooms with those who are in them.</summary>
public sealed partial class FortLayout
{
    /// <summary>What a room's picture has beyond the frame on each side; it lies behind the walls and floors.</summary>
    private static readonly Vector2 Beyond = new(48, 27);
    private const float Tallest = 190, ShareInFort = .9f, NearEdge = 11, UsualTall = 78;

    public static Rect2 PictureOf(Rect2 frame) => new(frame.Position - Beyond, frame.Size + Beyond * 2);

    private void Room(RoomView room, RoomPictures pictures, Figures figures)
    {
        RoomPicture picture = pictures.Of(room, _view.Season);
        Rect2 frame = new(room.Place.Column * Column + Wall / 2, FloorOf(room.Place.Storey) - RoomHigh, RoomWide, RoomHigh);
        (float from, float to) = FreeOfStairs(room.Place);
        List<FortPerson> people = [];
        foreach ((PersonView person, Spot spot) in room.People.Zip(picture.People))
        {
            Pose pose = figures.Of(person);
            float centimetre = Centimetre(spot), half = pose.SizeAt(centimetre).X / 2 / RoomWide * 100;
            // Who stands at the edge stands close to it, however wide they are.
            float at = spot.X <= NearEdge ? half + .5f : spot.X >= 100 - NearEdge ? 99.5f - half : spot.X;
            at = Math.Max(from + half * .85f, Math.Min(to - half * .85f, at));
            people.Add(new(pose, On(frame, at, spot.Down), centimetre, spot.IsMirrored));
        }
        FortItem? decoration = room.Decoration is null ? null : Decoration(room.Decoration, picture.Decoration, frame, people);
        // Who stands further back is drawn first.
        _rooms.Add(new(room, picture, frame, (LampAt(room.Place) * Column - Wall / 2) / RoomWide, [.. people.OrderBy(person => person.Feet.Y)], decoration));
    }

    /// <summary>Who is on their way stands on the walkway, before the walls and behind the railing.</summary>
    private void Walker(WalkerView walker, Figures figures)
    {
        const float Centimetre = ShareInFort * UsualTall / 100 * RoomHigh / Tallest;
        _walkers.Add(new(figures.Of(walker.Person), new((walker.Place.Column + walker.Across) * Column, FloorOf(walker.Place.Storey) + 4), Centimetre, walker.GoesLeft));
    }

    private FortItem Decoration(string key, Spot spot, Rect2 frame, List<FortPerson> people)
    {
        Vector2 size = _decorations.SizeOf(key) * spot.Tall / UsualTall;
        Vector2 foot = On(frame, spot.X, spot.Down);
        foreach (FortPerson person in people.Take(2))
        {
            float apart = (person.Box.Size.X + size.X) * .4f;
            if (Math.Abs(person.Feet.X - foot.X) < apart) foot.X = person.Feet.X + (foot.X > frame.GetCenter().X ? -1 : 1) * apart;
        }
        return new(Band.People, 0, $"decorations/{key}", new(foot - size * new Vector2(.5f, 1), size), spot.IsMirrored);
    }

    // Stairs stand before the walls: who is at that edge steps past them.
    private (float From, float To) FreeOfStairs(Place place)
    {
        const float Past = (.15f * Column - Wall / 2) / RoomWide * 100;
        return (_stairs.Contains((place.Storey, place.Column)) ? Past : 0, _stairs.Contains((place.Storey, place.Column + 1)) ? 100 - Past : 100);
    }

    private static float Centimetre(Spot spot) => ShareInFort * spot.Tall / 100 * RoomHigh / Tallest;
    private static Vector2 On(Rect2 frame, float x, float y) => frame.Position + frame.Size * new Vector2(x, y) / 100;
}
