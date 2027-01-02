using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Inside;

/// <summary>Somebody in their own room or cell (point 2204): one picture for every people and gender, they themselves standing in it, with level, relic, and their Morale or Terror against what one level more needs.</summary>
internal sealed partial class LodgerCard : Control
{
    public const float Wide = 98, Low = 165, High = 255;
    private const float Edge = 6, NameHigh = 23, BarHigh = 11, Relic = 32;
    // Whoever is 198 cm tall fills the room but for a hand's breadth.
    private const float PersonHigh = .93f, Tall = 198, Ground = .97f;
    /// <summary>Where on the bar one level more is reached: what goes past it is seen as well.</summary>
    private static readonly Share Mark = Share.Percent(80);
    private readonly KitTools _kit;
    private readonly LodgerView _of;
    private readonly bool _isHomeless;
    private readonly Texture2D _paper;

    /// <param name="isHomeless">They have no bed: the red dashes round them.</param>
    public LodgerCard(KitTools kit, LodgerView of, bool isHomeless, float high)
    {
        (_kit, _of, _isHomeless, _paper, MouseFilter, TextureFilter) = (kit, of, isHomeless, UnitCard.PaperOf(of.Who.Star), MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        Size = new(Wide, high);
        this.Meets(kit, of.Who.Unit);
        kit.Turns.Take(this, Fill);
    }

    public override void _Draw()
    {
        UnitCard.DrawPaper(this, _paper, Size);
        if (_isHomeless) Dashed.Draw(this, new Rect2(Vector2.Zero, Size).Grow(1), Colours.Bad);
    }

    private void Fill()
    {
        PersonView who = _of.Who;
        float wide = Size.X - 2 * Edge, high = Size.Y - 2 * Edge - NameHigh - BarHigh - 8;
        Control room = new() { ClipContents = true, MouseFilter = MouseFilterEnum.Ignore, Position = new(Edge, Edge), Size = new(wide, high) };
        AddChild(room);
        PictureBox wall = new(_kit, $"lodgings/{(who.Standing == Units.Standing.Thrall ? "cell" : "room")}/{who.People}-{(who.Gender == Gender.Man ? "man" : "woman")}", fills: true) { Size = room.Size };
        room.AddChild(wall);
        People.Figure figure = new(_kit);
        room.AddChild(figure);
        figure.Show(new(who.Look.Name, "rest"), who.Unit.Number, Math.Min(high, wide * 1.5f) * PersonHigh / Tall, new(wide / 2, high * Ground));
        AddChild(new LevelDisc(who.Level));
        if (_of.CouldRise) AddChild(new RisesSign { Position = new(7, 37), Size = new(20, 23) });
        if (who.Relic is { } relic)
        {
            Printing under = new();
            AddChild(under);
            under.Frame(new(Size.X - Edge - Relic, Edge, Relic, Relic), Colours.Card, Colours.Rarity(relic.Star.Whole), 2, 4);
            AddChild(new PictureBox(_kit, "relics/" + relic.Thing) { Position = new(Size.X - Edge - Relic + 2, Edge + 2), Size = new(Relic - 4, Relic - 4) });
        }

        float foot = Edge + high;
        AddChild(new ColorRect { Color = Colours.Card, MouseFilter = MouseFilterEnum.Ignore, Position = new(Edge, foot), Size = new(wide, NameHigh + BarHigh + 8) });
        AddChild(new Words(who.Name, TextSize.Small, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Least = 10, Position = new(Edge + 2, foot), Size = new(wide - 4, NameHigh) });
        AddChild(new Ruler(_of.CouldRise ? Colours.Good : Colours.Rarity(5), BarHigh)
        {
            CustomMinimumSize = Vector2.Zero,
            Position = new(Edge + 5, foot + NameHigh + 1),
            Size = new(wide - 10, BarHigh),
            Full = _of.Needs > Amount.Zero ? ((who.Spirits ?? Amount.Zero) * Mark / _of.Needs).AsShare() : Share.All,
            Marks = [Mark],
        });
    }
}

/// <summary>One level more is in reach: a green sign under the level, on a light rim so that it stands out from every wall.</summary>
internal sealed partial class RisesSign : Control
{
    public RisesSign() => (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        foreach (Vector2 aside in new Vector2[] { new(-2, 0), new(2, 0), new(0, -2), new(0, 2) }) Drawn.Of("up").Stamp(this, new(aside, Size), Colours.Card);
        Drawn.Of("up").Stamp(this, box, Colours.High);
    }
}

/// <summary>A place nobody has: its sign, pale in dashes.</summary>
internal sealed partial class FreePlace : Control
{
    private const float Side = 54;

    public FreePlace(KitTools kit, string sign)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        Icon picture = new(kit, sign, null) { CustomMinimumSize = Vector2.Zero, Size = new(Side, Side), IsGrey = true };
        AddChild(picture);
        Resized += () => picture.Position = (Size - picture.Size) / 2;
    }

    public override void _Draw()
    {
        DrawRect(new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Card with { A = .5f });
        Dashed.Draw(this, new Rect2(Vector2.Zero, Size).Grow(-3), Colours.Faint);
    }
}

/// <summary>Everybody who lives in a building, each in their own room; the same in the Dormitory and in the Prison.</summary>
internal static class Lodgers
{
    private const float Head = 54;

    public static void Lay(KitTools kit, Control on, BedsView beds, Rect2 where, int first, Action<int> turns)
    {
        bool areThralls = beds.Whose == Units.Standing.Thrall;
        string sign = areThralls ? Signs.Is + "thrall" : "needs/room";
        HeadOf(kit, on, sign, areThralls ? Line.Of("fort-page/inside/cells-taken") : Line.Of("fort-page/inside/beds-taken"), beds.Who.Count + beds.Without.Count, beds.Beds, where.Position);

        // Who has none comes first: that is what has to be seen.
        int all = beds.Without.Count + Math.Max(beds.Beds, beds.Who.Count);
        Rect2 cards = new(where.Position + new Vector2(0, Head), where.Size - new Vector2(0, Head));
        float high = Paged.HighOf(all, LodgerCard.Wide, LodgerCard.Low, LodgerCard.High, cards.Size);
        Paged.Lay(kit, on, all, new(LodgerCard.Wide, high), cards, first, turns, at =>
        {
            if (at >= beds.Without.Count + beds.Who.Count) return new FreePlace(kit, areThralls ? "buildings/prison" : "needs/room");
            bool isHomeless = at < beds.Without.Count;
            return new LodgerCard(kit, isHomeless ? beds.Without[at] : beds.Who[at - beds.Without.Count], isHomeless, high);
        });
    }

    /// <summary>How many of how many, in red when they are too many.</summary>
    public static void HeadOf(KitTools kit, Control on, string sign, Line says, int has, int of, Vector2 at)
    {
        Icon picture = new(kit, sign, says) { CustomMinimumSize = Vector2.Zero, Position = at + new Vector2(0, 2), Size = new(46, 46) };
        on.AddChild(picture);
        on.AddChild(new Words($"{has} / {of}", TextSize.Title, Weight.Heavy) { Ink = has > of ? Colours.Bad : Colours.Ink, Position = at + new Vector2(58, 0), Size = new(260, 50) });
    }
}
