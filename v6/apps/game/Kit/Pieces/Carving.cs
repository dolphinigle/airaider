using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A carved strip that runs down the whole side of a box; it repeats without a seam.</summary>
public sealed partial class Carving : Control
{
    private readonly KitTools _kit;
    private readonly bool _isMirrored;
    private Picture? _picture;

    public Carving(KitTools kit, CarvingOf of, float wide, bool isMirrored)
    {
        (_kit, Of, _isMirrored) = (kit, of, isMirrored);
        (CustomMinimumSize, MouseFilter, ClipContents, TextureFilter) = (new(wide, 0), MouseFilterEnum.Ignore, true, TextureFilterEnum.LinearWithMipmaps);
    }

    /// <summary>Another in its place, for a row that is filled anew.</summary>
    public CarvingOf Of
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            if (!IsInsideTree()) return;
            LetGo();
            Take();
        }
    }

    public override void _EnterTree() => Take();
    public override void _ExitTree() => LetGo();

    private void Take()
    {
        _picture = _kit.Pictures.Show(Of.Key, 1);
        _picture.Drawn = CustomMinimumSize.X * Of.Columns / _picture.Size.X * GetViewport().GetStretchTransform().Scale.X;
        _picture.Changed += QueueRedraw;
        QueueRedraw();
    }

    private void LetGo()
    {
        _picture!.Changed -= QueueRedraw;
        _picture.Dispose();
        _picture = null;
    }

    public override void _Draw()
    {
        if (_picture?.Texture is { } open)
        {
            Vector2 whole = _picture.Size;
            float own = whole.X / Of.Columns, high = MathF.Round(whole.Y * Size.X / own);
            // A hair inside its own column, so that the colour of the next one doesn't shine in.
            Rect2 from = _picture.Piece(new(own * Of.Column + 1, 0, own - 2, whole.Y));
            if (_isMirrored) DrawSetTransform(new(Size.X, 0), 0, new(-1, 1));
            for (float y = 0; y < Size.Y; y += high) DrawTextureRectRegion(open, new(0, y, Size.X, high), from);
            DrawSetTransform(Vector2.Zero);
        }
        float inner = _isMirrored ? 0 : Size.X;
        DrawLine(new(inner, 0), new(inner, Size.Y), Colours.Ink, 2);
    }
}

/// <summary>Which carving: a file may hold several strips side by side, one for each colour.</summary>
public readonly record struct CarvingOf(string Key, int Column = 0, int Columns = 1)
{
    private const int Tiers = 6;

    /// <param name="tier">None: it doesn't stand yet, so it has the look of its first.</param>
    public static CarvingOf Building(string building, int? tier) => new($"carvings/buildings/{building}", (tier ?? 1) - 1, Tiers);

    /// <summary>That of a kind of thing in its popup: "trait".</summary>
    public static CarvingOf Popup(string kind) => new($"carvings/popups/{kind}");
}
