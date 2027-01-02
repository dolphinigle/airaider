using Godot;
using Misfits.Game.Pictures;

namespace Misfits.Game.Kit.Pieces;

/// <summary>
/// One of the drawn pieces of a watched quest (D-1103 points 4191, 4337; assets/v6/quest-ui, E-0789): a frame, a ribbon, a badge. No ornament is drawn by code.
/// Its ends keep their shape, and only what lies between them is stretched.
/// </summary>
public sealed class Inlay : IDisposable
{
    /// <param name="Size">Of the picture.</param>
    /// <param name="Stretch">How much of it at the left, top, right and bottom is never stretched. None: all of it grows alike.</param>
    private sealed record Cut(float[] Size, float[]? Stretch);

    private readonly Action _changed;
    private readonly Picture _picture;
    private readonly float _left, _top, _right, _bottom;

    /// <param name="name">"ribbon-small": a row of quest-ui/pieces.json.</param>
    /// <param name="changed">It is there, or sharper: draw it again.</param>
    /// <param name="large">How many points of the page one of the picture has.</param>
    /// <param name="ends">In the place of the table's: how much at the left, top, right and bottom is never stretched, as shares of the picture.</param>
    public Inlay(KitTools kit, string name, Action changed, float large = .6f, float[]? ends = null) : this(kit, name, CutOf(kit, name).Size is [var wide, var high] ? new(wide, high) : default, changed, large)
    {
        if (ends is [var atLeft, var above, var atRight, var below]) (_left, _top, _right, _bottom) = (atLeft * Whole.X, above * Whole.Y, atRight * Whole.X, below * Whole.Y);
        else if (CutOf(kit, name).Stretch is [var left, var top, var right, var bottom]) (_left, _top, _right, _bottom) = (left, top, right, bottom);
    }

    /// <summary>A piece of a table of its own, which is never stretched.</summary>
    /// <param name="whole">How large its picture is.</param>
    public Inlay(KitTools kit, string name, Vector2 whole, Action changed, float large = .6f)
    {
        (Whole, _changed) = (whole, changed);
        _picture = kit.Pictures.Show($"quest-ui/{name}", large);
        _picture.Changed += changed;
    }

    private static Cut CutOf(KitTools kit, string name) => kit.Tables.Read<Dictionary<string, Cut>>("quest-ui/pieces")[name];

    /// <summary>How large the picture is.</summary>
    public Vector2 Whole { get; }

    /// <param name="of">How large its ends are, of their size in the picture. None: it goes by the place.</param>
    public void Draw(CanvasItem on, Rect2 where, Color? dye = null, float? of = null)
    {
        if (_picture.Texture is null || where.Size.X <= 0 || where.Size.Y <= 0) return;
        // A ribbon goes by its height, a frame that stretches both ways by its width.
        float large = of ?? (_top + _bottom > 0 ? where.Size.X / Whole.X : where.Size.Y / Whole.Y);
        if (_left + _right == 0)
        {
            Part(on, where, new(Vector2.Zero, Whole), dye);
            return;
        }
        if (_top + _bottom == 0 && where.Size.X < (_left + _right) * large)
        {
            // Rolled up so far that only its ends are left: each shows as much of its outer part as there is room, and nothing is squeezed.
            float half = where.Size.X / 2, shows = half / large;
            Part(on, new(where.Position, half, where.Size.Y), new(0, 0, shows, Whole.Y), dye);
            Part(on, new(where.Position + new Vector2(half, 0), half, where.Size.Y), new(Whole.X - shows, 0, shows, Whole.Y), dye);
            return;
        }
        float ends = Math.Min(1, where.Size.X / ((_left + _right) * large)), sides = Math.Min(1, where.Size.Y / Math.Max(1, (_top + _bottom) * large));
        ReadOnlySpan<float> fromX = [0, _left, Whole.X - _right, Whole.X], fromY = [0, _top, Whole.Y - _bottom, Whole.Y];
        ReadOnlySpan<float> toX = [0, _left * large * ends, where.Size.X - _right * large * ends, where.Size.X], toY = [0, _top * large * sides, where.Size.Y - _bottom * large * sides, where.Size.Y];
        for (int row = 0; row < 3; row++)
            for (int column = 0; column < 3; column++)
                Part(on, new(where.Position + new Vector2(toX[column], toY[row]), toX[column + 1] - toX[column], toY[row + 1] - toY[row]), new(fromX[column], fromY[row], fromX[column + 1] - fromX[column], fromY[row + 1] - fromY[row]), dye);
    }

    /// <param name="of">In the points of the picture.</param>
    public void Part(CanvasItem on, Rect2 where, Rect2 of, Color? dye = null)
    {
        if (_picture.Texture is { } open && where.Size is { X: > .01f, Y: > .01f } && of.Size is { X: > 0, Y: > 0 }) on.DrawTextureRectRegion(open, where, _picture.Piece(of), dye ?? Colors.White);
    }

    /// <summary>A piece broken out of it, of any shape.</summary>
    /// <param name="of">Its corners in the points of the picture, as many as it has where it is drawn.</param>
    public void Shard(CanvasItem on, Vector2[] where, Vector2[] of)
    {
        if (_picture.Texture is not { } open) return;
        Color[] plain = [Colors.White];
        Vector2[] shares = [.. of.Select(point => point / Whole)];
        on.DrawPolygon(where, plain, shares, open);
    }

    public void Dispose()
    {
        _picture.Changed -= _changed;
        _picture.Dispose();
    }
}

/// <summary>A drawn piece in a place of its own, as large as that is.</summary>
public partial class Ornament : Control
{
    private readonly KitTools _kit;
    private readonly string _name;
    private Inlay? _piece;

    public Ornament(KitTools kit, string name) => (_kit, _name, MouseFilter, TextureFilter) = (kit, name, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

    /// <summary>Of a pale piece: the colour it is dyed in.</summary>
    public Color Dye { get; set { field = value; QueueRedraw(); } } = Colors.White;

    /// <summary>How large the ends of a frame are, of their size in the picture. None: it goes by the place.</summary>
    public float? Ends { get; init; }

    /// <summary>What is never stretched at the left, top, right and bottom, as shares of the picture. None: what its table says.</summary>
    public float[]? Keeps { get; init; }

    public override void _EnterTree() => _piece = new(_kit, _name, QueueRedraw, ends: Keeps);

    public override void _ExitTree()
    {
        _piece?.Dispose();
        _piece = null;
    }

    public override void _Draw() => _piece?.Draw(this, new(Vector2.Zero, Size), Dye, Ends);
}
