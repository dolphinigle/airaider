using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Pictures;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>A room with everybody and everything at their places in it.</summary>
/// <param name="Picture">Of its building, or of the place as it waits for one.</param>
/// <param name="People">Who stands further back comes first.</param>
/// <param name="Free">A place where nobody belongs: somebody who comes by can stand there.</param>
/// <param name="Thing">Its decoration.</param>
internal sealed record Furnished(RoomPicture Picture, IReadOnlyList<FortPerson> People, FortPerson? Free, FortItem? Thing);

/// <summary>Who stands where in a room, and how large: in the fort, and alone on its building's page.</summary>
/// <param name="gateTier">What isn't built yet is a building site in that tier's way.</param>
internal sealed class Furnishing(Tables tables, int gateTier = 1)
{
    /// <summary>What a room's picture has beyond the frame on each side; it lies behind the walls and floors.</summary>
    private static readonly Vector2 Beyond = new(48, 27);
    private const float Tallest = 190, ShareInFort = .9f, NearEdge = 11, UsualTall = 78, Whole = 100;

    /// <summary>As wide as anybody, to find out where a visitor stands.</summary>
    private static readonly ResidentView Nobody = new(default, Standing.Merc, new("northerner-man/smithing-1"), Doing.Waits, new(null, Loudness.Normal, null, null));

    /// <summary>How long a centimetre is where most people stand.</summary>
    public const float UsualCentimetre = ShareInFort * UsualTall / Whole * FortLayout.RoomHigh / Tallest;

    private readonly RoomPictures _pictures = new(tables);
    private readonly Figures _figures = new(tables);
    private readonly DecorationSizes _decorations = new(tables);

    public static Rect2 PictureOf(Rect2 frame) => new(frame.Position - Beyond, frame.Size + Beyond * 2);

    /// <param name="free">From where to where people can stand, as shares of its width.</param>
    public Furnished Of(RoomView room, Key<Season> season, Rect2 frame, (float From, float To) free)
    {
        List<FortPerson> people = [];
        RoomPicture picture = RoomPictures.Site(gateTier, room.Where.Floor < 0);
        FortPerson? visitor = null;
        if (room.Building is { } building)
        {
            picture = _pictures.Of(building, room.Tier, room.Where.Floor < 0, season);
            foreach ((ResidentView person, Stand stand) in room.People.Where(person => person.Behind is null).Zip(picture.People)) people.Add(Person(person, room, stand, frame, free));
            if (picture.People.Count > people.Count) visitor = Person(Nobody, room, picture.People[people.Count], frame, free);
            // Further keepers stand right behind a thrall.
            foreach (ResidentView keeper in room.People)
                if (people.Find(one => one.Who.Unit == keeper.Behind) is { } thrall)
                    people.Add(thrall with { Who = keeper, Feet = thrall.Feet + new Vector2(thrall.IsMirrored ? 62 : -62, -16) * thrall.Centimetre / UsualCentimetre });
        }
        FortItem? thing = room.Decoration is { } stands ? Decoration(stands, picture.Decoration, frame, [.. people.Select(BoxOf)]) : null;
        return new(picture, [.. people.OrderBy(person => person.Feet.Y)], visitor, thing);
    }

    private Rect2 BoxOf(FortPerson person) => _figures.Of(new(person.Who.Look.Name, "idle")) is { } pose ? new(person.Feet - new Vector2(pose.SizeAt(person.Centimetre).X / 2, 0), pose.SizeAt(person.Centimetre)) : default;

    private FortPerson Person(ResidentView person, RoomView room, Stand stand, Rect2 frame, (float From, float To) free)
    {
        (float from, float to) = (free.From * Whole, free.To * Whole);
        float centimetre = ShareInFort * stand.Tall / Whole * FortLayout.RoomHigh / Tallest, half = _figures.Of(new(person.Look.Name, "idle")).SizeAt(centimetre).X / 2 / FortLayout.RoomWide * Whole;
        // Who stands at the edge stands close to it, however wide they are.
        float at = stand.X <= NearEdge ? half + .5f : stand.X >= Whole - NearEdge ? Whole - .5f - half : stand.X;
        // Where much of the room is taken, as by a stair in its middle, everybody moves together.
        const float Roomy = 80;
        if (to - from < Roomy) at = from + at / Whole * (to - from);
        at = Math.Max(from + half * .85f, Math.Min(to - half * .85f, at));
        return new(person, room.Where, On(frame, at, stand.Down), centimetre, stand.IsMirrored);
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

    private static Vector2 On(Rect2 frame, float x, float y) => frame.Position + frame.Size * new Vector2(x, y) / Whole;
}
