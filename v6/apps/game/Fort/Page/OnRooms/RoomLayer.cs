using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Kit;

namespace Misfits.Game.Fort.Page.OnRooms;

/// <summary>What a layer lays over one building: in its first room, and as large as that is now.</summary>
internal abstract partial class RoomPiece<TView>(TView view, Key<BuildingKind> building, Spot where) : Control where TView : class
{
    public TView View { get; } = view;
    public Key<BuildingKind> Building { get; } = building;
    public Spot Where { get; } = where;

    /// <param name="room">Where its room is on the page now.</param>
    public abstract void Lie(Rect2 room);
}

/// <summary>A layer over the fort: a piece a building, and every room in the colour of what is said about it. It lies on the stage and goes with its camera.</summary>
internal abstract partial class RoomLayer<TView, TPiece> : Control where TView : class where TPiece : RoomPiece<TView>
{
    protected const float Rim = 3, StrongRim = 6;
    /// <summary>So long a picture may take over making pieces; there are up to 55 of them, and most change every week.</summary>
    private const ulong LongestMaking = 3000;

    private readonly Dictionary<Key<BuildingKind>, TPiece> _pieces = [];
    private readonly Queue<TView> _toMake = new();

    protected RoomLayer(KitTools kit, FortStage stage)
    {
        (Kit, Stage, MouseFilter, Visible) = (kit, stage, MouseFilterEnum.Ignore, false);
        stage.Moved += Follow;
        VisibilityChanged += Follow;
    }

    protected KitTools Kit { get; }
    protected FortStage Stage { get; }
    protected IReadOnlyDictionary<Key<BuildingKind>, TPiece> Pieces => _pieces;

    /// <summary>The building that was pressed: it is framed, and the page tells about it at its side.</summary>
    public Key<BuildingKind>? Picked { get; set { if (field != value) { field = value; QueueRedraw(); } } }

    protected abstract Key<BuildingKind> BuildingOf(TView view);
    protected abstract TPiece Made(TView view);
    /// <summary>The colour of a room, if it has one.</summary>
    protected abstract void Paint(Key<BuildingKind> building, Rect2 room);

    /// <summary>What stayed the same isn't made anew; the rest is made in the pictures that follow, also while nobody sees it.</summary>
    public virtual void Show(Seq<TView> views)
    {
        HashSet<Key<BuildingKind>> there = [.. views.Select(BuildingOf)];
        foreach (Key<BuildingKind> gone in _pieces.Keys.Where(one => !there.Contains(one)).ToList())
        {
            _pieces[gone].QueueFree();
            _pieces.Remove(gone);
        }
        _toMake.Clear();
        foreach (TView view in views.Where(view => _pieces.GetValueOrDefault(BuildingOf(view))?.View.Equals(view) != true)) _toMake.Enqueue(view);
    }

    /// <summary>All of them now, for a picture.</summary>
    internal void MakeAll()
    {
        while (_toMake.TryDequeue(out TView? next)) Make(next);
    }

    public override void _Process(double delta)
    {
        for (ulong begun = Time.GetTicksUsec(); _toMake.TryDequeue(out TView? next) && Time.GetTicksUsec() - begun < LongestMaking;) Make(next);
    }

    public override void _Draw()
    {
        if (Stage.Layout is not { } fort) return;
        Rect2 page = new(Vector2.Zero, Size);
        foreach (FortRoom room in fort.Rooms)
        {
            Rect2 box = Stage.OnPage(room.Frame);
            if (!page.Intersects(box) || room.Room.Building is not { } building) continue;
            Paint(building, box);
            if (Picked == building) DrawRect(box.Grow(-StrongRim / 2), Colours.Lit, false, StrongRim);
        }
    }

    protected void Tint(Rect2 box, Color colour, float strength, float rim)
    {
        DrawRect(box, colour with { A = strength });
        DrawRect(box.Grow(-rim / 2), colour, false, rim);
    }

    protected void Darken(Rect2 box) => DrawRect(box, Colours.Shade with { A = .62f });

    private void Make(TView view)
    {
        Key<BuildingKind> building = BuildingOf(view);
        if (_pieces.Remove(building, out TPiece? old)) old.QueueFree();
        TPiece piece = Made(view);
        piece.MouseFilter = MouseFilterEnum.Ignore;
        _pieces[building] = piece;
        AddChild(piece);
        if (IsVisibleInTree()) Follow(piece);
    }

    private void Follow()
    {
        if (!IsVisibleInTree()) return;
        foreach (TPiece piece in _pieces.Values) Follow(piece);
        QueueRedraw();
    }

    private void Follow(TPiece piece)
    {
        Rect2 room = Stage.OnPage(FortLayout.FrameOf(piece.Where));
        piece.Visible = new Rect2(Vector2.Zero, Size).Intersects(room);
        if (piece.Visible) piece.Lie(room);
    }
}
