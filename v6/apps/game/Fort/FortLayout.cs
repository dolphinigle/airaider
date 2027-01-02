using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>
/// Puts the fort together from its drawn pieces: which piece goes where, how large, and what covers what. The accepted working layout is E-0674's
/// page4.html; its numbers are kept as they are there. The middle of the picture's units: a column is 1600 wide, a storey 784 high, the ground's floor is 0.
/// </summary>
public sealed partial class FortLayout
{
    private static readonly Key<BuildingKind> Gate = new("gate");
    public const float Column = 1600, Storey = 784, RoomWide = 1440, RoomHigh = 720;
    /// <summary>A wall's width between two rooms.</summary>
    private const float Wall = Column - RoomWide;
    // The walls were drawn for 220 and are narrowed to 160; the roofs were drawn for a column of 1440.
    private const float WallScale = Wall / 220 * 1.03f, WallTall = 1.12f, RoofScale = Column / RoomWide, WalkScale = Column / 1280;
    private const float Endless = 100_000;

    private readonly List<FortItem> _items = [];
    private readonly List<FortRoom> _rooms = [];
    private readonly List<FortPerson> _people = [], _free = [];
    private readonly List<FortItem> _things = [], _wallThings = [];
    private readonly List<FortLight> _lamps = [], _windows = [];
    private readonly List<FlagPlace> _flags = [];
    private readonly FortView _view;
    private readonly DecorationSizes _decorations;
    private readonly FortPieces _pieces;
    private readonly Outline _outline;
    private readonly IReadOnlyList<Roof> _roofs;
    private readonly IReadOnlyList<Flight> _stairs;
    private readonly IReadOnlySet<Spot> _cloths;

    public FortLayout(FortView view, Tables tables)
    {
        Furnishing furnishing = new(tables, view.GateTier);
        _decorations = new(tables);
        (_view, _pieces, _outline) = (view, new(tables, view.GateTier, view.HasSnow), new(view.Rooms));
        (_roofs, _stairs) = (Roofs.Of(_outline, _pieces), [.. view.Stairs.Select(stair => new Flight(stair.Floor, stair.Along.Hundredths / 100f))]);
        _cloths = Cloths();
        foreach (RoomView room in view.Rooms) Room(room, furnishing);
        foreach (int storey in _outline.Storeys) Front(storey);
        foreach (Roof roof in _roofs.OrderBy(roof => roof.Storey).ThenBy(roof => roof.IsCrown)) RoofOn(roof);
        foreach (Flight stair in _stairs) Stair(stair);
        Yard();
        // Those of one depth keep the order they were put in.
        Items = [.. _items.OrderBy(item => item.Band).ThenBy(item => item.Depth)];
    }

    /// <summary>All pieces but the rooms' own, in the order they are drawn.</summary>
    public IReadOnlyList<FortItem> Items { get; }
    public IReadOnlyList<FortRoom> Rooms => _rooms;
    /// <summary>Everybody at their place. What they do there, and who leaves it for a moment, is <see cref="FortPeople"/>'s.</summary>
    public IReadOnlyList<FortPerson> People => _people;
    /// <summary>Places in the rooms where nobody belongs: somebody who comes by can stand there.</summary>
    public IReadOnlyList<FortPerson> FreePlaces => _free;
    public Outline Outline => _outline;
    /// <summary>The decorations in the rooms, and those before a wall.</summary>
    public IReadOnlyList<FortItem> Things => _things;
    public IReadOnlyList<FortItem> WallThings => _wallThings;
    public IReadOnlyList<Flight> Stairs => _stairs;
    public IReadOnlyList<FortLight> Lamps => _lamps;
    public IReadOnlyList<FortLight> Windows => _windows;
    public IReadOnlyList<FlagPlace> Flags => _flags;

    /// <summary>The middle of its Gate, where the road ends.</summary>
    public float GateAt => _view.Rooms.First(room => room.Building == Gate).Where.Column * Column + Column / 2;

    /// <summary>Everything that is built, with its roofs.</summary>
    public Rect2 Bounds { get => field == default ? field = Built() : field; }

    private Rect2 Built() => _items.Where(item => item.Band is Band.Front or Band.Walks).Select(item => item.Seen).Aggregate((all, one) => all.Merge(one));

    internal static float FloorOf(int storey) => -storey * Storey;

    private void Put(Band band, string name, Vector2 at, Shape shape, float depth = 0)
    {
        if (_pieces.Find(name, shape.IsBelow) is not { } piece) throw new KeyNotFoundException($"Tier {_pieces.Tier} has no piece {name}.");
        Vector2 size = piece.Size * new Vector2(shape.Scale * shape.Wider, shape.Scale * shape.Taller);
        float foot = piece.Foot.X * shape.Scale * shape.Wider;
        Vector2 corner = at - new Vector2(shape.IsFlipped ? size.X - foot : foot, piece.Foot.Y * shape.Scale * shape.Taller);
        _items.Add(new(band, depth, piece.Key, new(corner, size), shape.IsFlipped, shape.Cut));
    }

    /// <summary>How a piece is drawn at its place.</summary>
    private readonly record struct Shape(bool IsBelow = false, bool IsFlipped = false, Rect2? Cut = null, float Scale = 1, float Wider = 1, float Taller = 1)
    {
        public Shape() : this(false) { }
    }

    private static Rect2 Between(float left, float right, float top = -Endless, float bottom = Endless) => new(left, top, right - left, bottom - top);
    private static float Chance(int column, int storey, int what) => Outline.Chance(column, storey, what);
    private static int Turn(int number, int of) => (number % of + of) % of;
}
