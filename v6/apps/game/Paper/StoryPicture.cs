using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>An event's picture, and before it those it is about: cut out of paper, a little over its frame (point 3441), each with their name.</summary>
internal sealed partial class StoryPicture : Control
{
    /// <summary>So much those before it need below its frame: their feet and their names.</summary>
    public const float Under = Feet + CastRow.Under;
    /// <summary>So much of that is their feet.</summary>
    public const float Feet = 12;
    private const float Frame = 3, PersonHigh = .74f, Over = 14, StampWide = 330, StampTilt = -10;
    private readonly PictureBox _picture;
    private readonly CastRow _people;
    private readonly Control? _stamp;

    /// <summary>Nobody steps over its frame: in a small one they would look cut off.</summary>
    public bool StaysInside { get; init; }

    /// <param name="isBreaking">It is stamped: it could not wait.</param>
    /// <param name="hasNames">At their feet.</param>
    public StoryPicture(KitTools kit, string picture, Seq<CastView> cast, bool isBreaking = false, bool hasNames = true)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        AddChild(_picture = new(kit, OrStandIn(kit, picture), fills: true));
        AddChild(_people = new(kit, cast, hasNames));
        if (isBreaking) AddChild(_stamp = Stamped(kit));
        Resized += Place;
    }

    /// <summary>Some stories are still to be drawn (v6-todo): carved wood stands in for them.</summary>
    internal static string OrStandIn(KitTools kit, string picture) => kit.Pictures.Has(picture) ? picture : "paper/gallery";

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw()
    {
        DrawRect(new Rect2(Vector2.Zero, Size).Grow(Frame), Colours.Ink);
    }

    private void Place()
    {
        _picture.Size = Size;
        float high = Math.Min(Size.Y * PersonHigh, CastRow.Highest);
        (_people.Position, _people.Size) = (StaysInside ? new(0, Size.Y - high) : new(-Over, Size.Y + Feet - high), new(Size.X, high));
        if (_stamp is not null) _stamp.Position = Size - new Vector2(StampWide + 24, _stamp.Size.Y + 48);
    }

    private static TextureRect Stamped(KitTools kit)
    {
        Texture2D ring = Printed.Of("stamp");
        Vector2 size = new(StampWide, MathF.Round(StampWide * ring.GetHeight() / ring.GetWidth()));
        TextureRect stamp = new() { Texture = ring, ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, Size = size, PivotOffset = size / 2, RotationDegrees = StampTilt, MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps };
        // On a picture the red alone would be lost.
        stamp.AddChild(new ColorRect { ShowBehindParent = true, Size = size, MouseFilter = MouseFilterEnum.Ignore, Color = Colours.Card with { A = .78f } });
        stamp.AddChild(new Words(kit, Line.Of("paper/breaking"), TextSize.Title, Weight.Heavy) { Ink = Colours.Stamp, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(size.X * .08f, size.Y * .2f), Size = new(size.X * .84f, size.Y * .6f) });
        return stamp;
    }
}
