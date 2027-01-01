using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>The one big step of the game, on a carved sign with a golden wolf at each end: End Week, Next Week (points 2934, 4152).</summary>
public sealed partial class WoodenBoard : Pressable
{
    private const float Wide = 280, Across = .6f, Outline = 6, FieldDown = .575f;
    /// <summary>Where its two iron rings are, as shares of its size.</summary>
    public static readonly Vector2 LeftRing = new(.14f, .09f), RightRing = new(.86f, .09f);
    private static ImageTexture? _board;
    private readonly string _words;

    /// <param name="wide">How wide it is; its height follows.</param>
    public WoodenBoard(KitTools kit, Line words, Action does, float wide = Wide) : base(kit, does)
    {
        _words = kit.Book.Say(words);
        _board ??= WithSmallerCopies();
        CustomMinimumSize = new(wide, MathF.Round(wide * _board.GetHeight() / _board.GetWidth()));
        (SizeFlagsHorizontal, SizeFlagsVertical) = (SizeFlags.ShrinkCenter, SizeFlags.ShrinkCenter);
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
    }

    protected override string PressSound => "confirm";

    protected override void Changed()
    {
        Material = State == PressState.Impossible ? Colours.Locked : null;
        QueueRedraw();
    }

    public override void _Draw()
    {
        Rect2 box = new(0, State switch { PressState.Under => -1, PressState.Pressed => 2, _ => 0 }, Size);
        Color light = State switch { PressState.Under => new(1.12f, 1.12f, 1.12f), PressState.Pressed => new(.82f, .82f, .82f), _ => Colors.White };
        DrawTextureRect(_board, box, false, light);

        // Between the two wolves; a longer word in another language gets smaller.
        Font font = Type.Of(Weight.Heavy);
        float room = Size.X * Across;
        int size = (int)TextSize.Heading;
        while (size > (int)TextSize.Small && font.GetStringSize(_words, fontSize: size).X > room) size--;
        Vector2 at = new((Size.X - room) / 2, box.Position.Y + Size.Y * FieldDown - font.GetHeight(size) / 2 + font.GetAscent(size));
        DrawStringOutline(font, at, _words, HorizontalAlignment.Center, room, size, (int)Outline, Colours.Ink);
        DrawString(font, at, _words, HorizontalAlignment.Center, room, size, Colours.Card);
        DrawFocus(box);
    }

    private static ImageTexture WithSmallerCopies()
    {
        Image board = GD.Load<Texture2D>("res://Kit/drawn/end-week.webp").GetImage();
        board.GenerateMipmaps();
        return ImageTexture.CreateFromImage(board);
    }
}
