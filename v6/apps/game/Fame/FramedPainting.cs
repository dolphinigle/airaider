using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Fame;

/// <summary>A painting of the fort in its golden frame; where there is none yet, the cloth hangs over it.</summary>
internal sealed partial class FramedPainting : Control
{
    /// <summary>Its width and height; and where the canvas is in it, in shares of both.</summary>
    public const float Ratio = 1200f / 759;
    private static readonly Rect2 Hole = new(.0905f, .077f, .818f, .786f), ClothLies = new(.03f, .05f, .94f, 1.02f);
    private readonly PictureBox _cloth, _frame;
    private readonly Canvas _canvas = new();

    public FramedPainting(KitTools kit)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        (_frame, _cloth) = (new(kit, "prestige/frame"), new(kit, "prestige/cloth"));
        foreach (Control part in new Control[] { _canvas, _frame, _cloth }) AddChild(part);
        Resized += Lay;
    }

    public override void _Ready() => Lay();

    /// <summary>How large a canvas is asked for.</summary>
    public static Vector2I CanvasOf(float wide) => new((int)(wide * Hole.Size.X), (int)(wide / Ratio * Hole.Size.Y));

    public PictureBox Cloth => _cloth;

    /// <summary>None: nothing is painted on it.</summary>
    public Texture2D? Painted { set { _canvas.Shows = value; _canvas.QueueRedraw(); } }

    private void Lay()
    {
        (_frame.Position, _frame.Size) = (Vector2.Zero, Size);
        (_canvas.Position, _canvas.Size) = (Hole.Position * Size, Hole.Size * Size);
        (_cloth.Position, _cloth.Size, _cloth.PivotOffset) = (ClothLies.Position * Size, ClothLies.Size * Size, new(ClothLies.Size.X * Size.X / 2, 0));
    }

    private sealed partial class Canvas : Control
    {
        public Texture2D? Shows { get; set; }

        public Canvas() => (MouseFilter, TextureFilter) = (MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

        public override void _Draw()
        {
            Rect2 all = new(Vector2.Zero, Size);
            if (Shows is null)
            {
                DrawRect(all, Colours.Sunk);
                return;
            }
            Vector2 whole = Shows.GetSize();
            Vector2 part = Size / Math.Max(Size.X / whole.X, Size.Y / whole.Y);
            DrawTextureRectRegion(Shows, all, new((whole - part) / 2, part));
        }
    }
}
