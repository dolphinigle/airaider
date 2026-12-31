using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A carved strip that runs down the whole side of a box; it repeats without a seam.</summary>
public sealed partial class Carving : Control
{
    private readonly Texture2D _picture;
    private readonly Rect2 _from;
    private readonly bool _isMirrored;

    /// <param name="column">A file may hold several strips side by side, one for each colour.</param>
    public Carving(string file, float wide, bool isMirrored, int column = 0, int columns = 1)
    {
        Image all = GD.Load<Texture2D>($"res://Kit/drawn/{file}.webp").GetImage();
        int own = all.GetWidth() / columns;
        // A picture of its own, so that it can repeat; with its smaller copies, as it is shown at half its size.
        Image strip = all.GetRegion(new(column * own, 0, own, all.GetHeight()));
        strip.GenerateMipmaps();
        (_picture, _from, _isMirrored) = (ImageTexture.CreateFromImage(strip), new(0, 0, own, all.GetHeight()), isMirrored);
        (CustomMinimumSize, MouseFilter, TextureRepeat) = (new(wide, 0), MouseFilterEnum.Ignore, TextureRepeatEnum.Enabled);
    }

    public override void _Draw()
    {
        if (_isMirrored) DrawSetTransform(new(Size.X, 0), 0, new(-1, 1));
        DrawTextureRectRegion(_picture, new(Vector2.Zero, Size), _from with { Size = new(_from.Size.X, Size.Y * _from.Size.X / Size.X) });
        DrawSetTransform(Vector2.Zero);
        float inner = _isMirrored ? 0 : Size.X;
        DrawLine(new(inner, 0), new(inner, Size.Y), Colours.Ink, 2);
    }
}
