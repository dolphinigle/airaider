using Godot;
using Misfits.Core;

namespace Misfits.Game.Kit.Pieces;

/// <summary>A block of printer's ink with pale words on it, and a pointing hand: where the newspaper sends its reader (E-0785).</summary>
public sealed partial class InkButton : Pressable
{
    private const float HandShare = .62f, Edge = .3f;
    private readonly Words _words;
    private readonly PrintedBox? _hand;

    public InkButton(KitTools kit, Line words, Action does, TextSize letters = TextSize.Heading, bool hasHand = true) : base(kit, does)
    {
        AddChild(_words = new(kit, words, letters, Weight.Heavy) { IsSign = true, Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true });
        if (hasHand) AddChild(_hand = new("hand", 10));
        Resized += Place;
        TextureFilter = TextureFilterEnum.LinearWithMipmaps;
    }

    protected override string PressSound => "confirm";

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw()
    {
        DrawTextureRect(Printed.Of("ink"), new(0, State == PressState.Pressed ? 2 : 0, Size), false, State == PressState.Under ? new Color(1.9f, 1.7f, 1.5f) : Colors.White);
        DrawFocus(new(Vector2.Zero, Size));
    }

    private void Place()
    {
        float edge = Size.Y * Edge, hand = 0;
        if (_hand is not null)
        {
            float high = Size.Y * HandShare;
            hand = high * _hand.Texture.GetWidth() / _hand.Texture.GetHeight();
            (_hand.CustomMinimumSize, _hand.Size, _hand.Position) = (Vector2.Zero, new(hand, high), new(Size.X - hand - edge, (Size.Y - high) / 2));
        }
        (_words.Position, _words.Size) = (new(edge, 0), new(Size.X - 2 * edge - (hand > 0 ? hand + edge / 2 : 0), Size.Y));
    }
}
