using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Kit.Pieces;

/// <summary>
/// A place for a picture. It has its size from the beginning, is quiet paper until the picture is there, and lets it go when it leaves the screen.
/// </summary>
public partial class PictureBox : Control
{
    private readonly KitTools _kit;
    private Picture? _picture;

    /// <param name="key">Its name among all pictures: "relics/melee-2-1".</param>
    public PictureBox(KitTools kit, string key, bool fills = false)
    {
        (_kit, Key, Fills) = (kit, key, fills);
        (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);
        Resized += Measure;
    }

    /// <summary>Another picture in the same place, for a row that is filled anew.</summary>
    public string Key
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            if (IsInsideTree()) Take();
        }
    }

    /// <summary>Covers the whole place and is cut at the edges. Otherwise it is seen whole, in the middle.</summary>
    public bool Fills { get; }

    /// <summary>Which part of it is shown, in shares of the whole.</summary>
    public Rect2 Part { get; init; } = new(0, 0, 1, 1);

    /// <summary>Where a picture that is seen whole lies if its place is higher: .5 in the middle, 1 on the ground.</summary>
    public float Down { get; init; } = .5f;

    /// <summary>Something lies over its upper left corner, so its id begins further right.</summary>
    public float IdFromLeft { get; init; }

    /// <summary>What it shows now. None: it isn't on the screen.</summary>
    protected Picture? Shown => _picture;

    /// <summary>Where the whole picture would lie, were nothing of it cut off.</summary>
    protected Rect2 Lies => new((Size - (Vector2)_picture!.Size * Scaling()) / 2, (Vector2)_picture.Size * Scaling());

    /// <summary>It has come, or has another place.</summary>
    protected virtual void Placed() { }

    public override void _EnterTree() => Take();
    public override void _ExitTree() => LetGo();

    public override void _Draw()
    {
        if (_picture?.Texture is not { } open)
        {
            if (Fills) DrawRect(new(Vector2.Zero, Size), Colours.Sunk);
            return;
        }
        Vector2 whole = _picture.Size * Part.Size, room = Size / Scaling();
        Vector2 corner = _picture.Size * Part.Position;
        if (Fills) DrawTextureRectRegion(open, new(Vector2.Zero, Size), _picture.Piece(new(corner + (whole - room) / 2, room)));
        else DrawTextureRectRegion(open, new((Size - whole * Scaling()) * new Vector2(.5f, Down), whole * Scaling()), _picture.Piece(new(corner, whole)));
        PictureId.Write(this, Key, Size, IdFromLeft);
    }

    private void Take()
    {
        LetGo();
        _picture = _kit.Pictures.Show(Key, 1);
        _picture.Changed += QueueRedraw;
        Measure();
    }

    private void LetGo()
    {
        if (_picture is null) return;
        _picture.Changed -= QueueRedraw;
        _picture.Dispose();
        _picture = null;
    }

    // The loader wants to know how large it is on the player's own screen, not on the 1920 x 1080 the pages are laid out for.
    private void Measure()
    {
        if (_picture is null || Size.X <= 0 || Size.Y <= 0) return;
        _picture.Drawn = Scaling() * GetViewport().GetStretchTransform().Scale.X;
        QueueRedraw();
        Placed();
    }

    private float Scaling()
    {
        Vector2 each = Size / (_picture!.Size * Part.Size);
        return Fills ? Math.Max(each.X, each.Y) : Math.Min(each.X, each.Y);
    }
}
