using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;

namespace Misfits.Game.Fort.Page.OnRooms;

/// <summary>The last thing on a room's plate: a number with what it is of.</summary>
internal abstract partial class PlateEnd : Control
{
    public const float High = RoomPlate.High;
    public float Wide { get; protected set; }
}

/// <summary>A few words as the plate's end.</summary>
internal sealed partial class PlateWords : PlateEnd
{
    public PlateWords(string says)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        Wide = Words.WidthOf(says, TextSize.Plain, Weight.Heavy);
        AddChild(new Words(says, TextSize.Plain, Weight.Heavy) { Ink = Colours.OnDark, Size = new(Wide, High) });
    }
}

/// <summary>At the top left of a room: the tier on its banner, the sign, the name and the one number that counts in this layer. It keeps its size however near the camera is.</summary>
internal sealed partial class RoomPlate : Control
{
    public const float High = 32;
    private const float Banner = 26, Sign = 28, Gap = 5, LeastForName = 150, LeastForPlate = 92, LeastOfName = .8f;
    private readonly Words _name;
    private readonly PlateEnd? _end;
    private readonly Icon? _auto;
    private readonly bool _isBad;

    /// <param name="isBad">It lies on red.</param>
    /// <param name="isAuto">The building chooses by itself what it makes (4149).</param>
    public RoomPlate(KitTools kit, Key<BuildingKind> building, Line name, int tier, PlateEnd? end, bool isBad = false, bool isAuto = false)
    {
        (_isBad, _end, MouseFilter) = (isBad, end, MouseFilterEnum.Ignore);
        AddChild(new TierBanner(tier, Banner - 3) { Position = new(3, 0) });
        AddChild(Small(kit, Signs.Of(building), new(Banner + 3, 2), Sign));
        AddChild(_name = new(kit, name, TextSize.Small, Weight.Bold) { Ink = Colours.OnDark, GivesWay = true });
        if (isAuto) AddChild(_auto = Small(kit, "buttons/auto", Vector2.Zero, Sign - 2));
        if (end is not null) AddChild(end);
    }

    /// <summary>Somebody is held: what counts now is what they would add.</summary>
    public bool IsAsked { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    public void Lie(Rect2 room)
    {
        Visible = room.Size.X >= LeastForPlate;
        if (!Visible) return;
        float left = Banner + Sign + 3 + Gap, auto = _auto is null ? 0 : Sign + Gap, end = _end is null ? 0 : _end.Wide + Gap, free = room.Size.X - 8 - left - auto - end - 6, whole = Words.WidthOf(_name.Text, TextSize.Small, Weight.Bold);
        // A name that would become too small to read gives its place to the number: the sign says which building it is.
        _name.Visible = room.Size.X >= LeastForName && free >= whole * LeastOfName;
        float name = _name.Visible ? Math.Min(free, whole) : 0, at = left + name + (name > 0 ? Gap : 0);
        (_name.Position, _name.Size) = (new(left, 0), new(name, High));
        _auto?.Position = new(at, 3);
        _end?.Position = new(at + auto, 0);
        (Position, Size) = ((room.Position + new Vector2(4, 3)).Round(), new(at + auto + end + 2, High));
    }

    public override void _Draw()
    {
        Rect2 box = new(Vector2.Zero, Size);
        DrawRect(box, _isBad && !IsAsked ? Colours.Bad with { A = .95f } : Colours.Plate);
        DrawRect(box, Colours.Gilt, false, 1.5f);
    }

    private static Icon Small(KitTools kit, string key, Vector2 at, float side) => new(kit, key, null) { CustomMinimumSize = Vector2.Zero, Position = at, Size = new(side, side) };
}

/// <summary>Cards on the floor of a room, in one line and as small as the room is.</summary>
internal static class OnTheFloor
{
    private const float CardsHigh = .5f, Highest = 104, Lowest = 34, Above = .05f, Between = 5;

    public static void Lay(IReadOnlyList<Control> cards, Vector2 whole, Rect2 room)
    {
        float high = Math.Clamp(room.Size.Y * CardsHigh, Lowest, Highest), scale = high / whole.Y, step = Math.Min(whole.X * scale + Between, (room.Size.X - 8 + Between) / Math.Max(1, cards.Count));
        float first = room.GetCenter().X - (step * cards.Count - Between) / 2;
        for (int at = 0; at < cards.Count; at++)
            (cards[at].Position, cards[at].Scale) = (new Vector2(first + at * step, room.End.Y - room.Size.Y * Above - high).Round(), new(scale, scale));
    }

    /// <summary>Where such a card is on the page.</summary>
    public static Rect2 BoxOf(Control card) => new(card.Position, card.Size * card.Scale);
}
