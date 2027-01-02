using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Playback;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Paper.Retired;

/// <summary>An open envelope with the first lines of a letter looking out of it: a press reads the whole. Under the pointer the sheet comes out a little.</summary>
internal sealed partial class Envelope : Pressable
{
    public const float Widest = 620;
    // Measured in the drawn envelope: where its front begins at the left, in the middle and at the right.
    private const float Shape = 281 / 832f, FrontLeft = .135f, FrontMiddle = .425f, FrontRight = .145f;
    private const float SheetIn = .055f, Above = 16, Sides = 26, Out = 10, StampHigh = .6f, StampShape = 226 / 269f, HeartHigh = .3f, SlideSeconds = .16f;
    // The field of the stamp's frame.
    private static readonly Rect2 Field = new(32 / 226f, 32 / 269f, 162 / 226f, 203 / 269f);
    private readonly PictureBox _back, _heart, _stamp, _face;
    private readonly SheetPiece _sheet;
    private readonly FrontPiece _front;
    private readonly Words _hello, _read;
    private float _out;
    private Tween? _slides;

    /// <param name="hello">How the letter begins.</param>
    public Envelope(KitTools kit, CastView who, string hello, Action opens) : base(kit, opens)
    {
        _back = new(kit, "letters/envelope");
        _sheet = new(kit);
        _hello = new(hello, TextSize.Plain) { Wraps = true, IsSlanted = true };
        _front = new(kit);
        _heart = new(kit, "letters/heart");
        _read = new(kit, Line.Of("mail-room/read"), TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true };
        _stamp = new(kit, "letters/stamp-frame");
        _face = new(kit, Faces.Painted(who.Look.Name, null), fills: true);
        foreach (Control part in new Control[] { _back, _sheet, _hello, _front, _heart, _read, _stamp, _face }) AddChild(part);
        Resized += Place;
    }

    protected override string PressSound => "confirm";

    public float HighAt(float wide) => Out + Above + _hello.HighAt(TextWide(Math.Min(wide, Widest))) + 8 + Math.Min(wide, Widest) * Shape * (1 - FrontLeft);

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw() => DrawFocus(new(Vector2.Zero, Size));

    protected override void Changed()
    {
        base.Changed();
        float wanted = State is PressState.Under or PressState.Pressed ? 1 : 0;
        if (!IsInsideTree() || _slides is not null && wanted == _out) return;
        _slides?.Kill();
        _slides = CreateTween().SetTrans(Tween.TransitionType.Cubic).SetEase(Tween.EaseType.Out);
        _slides.TweenMethod(Callable.From<float>(Slide), _out, wanted, SlideSeconds);
    }

    private static float TextWide(float wide) => wide * (1 - 2 * SheetIn) - 2 * Sides;

    private void Slide(float out_)
    {
        _out = out_;
        Place();
    }

    private void Place()
    {
        float wide = Math.Min(Size.X, Widest), left = (Size.X - wide) / 2, high = wide * Shape, top = Size.Y - high, sheet = Out * (1 - _out);
        foreach (Control whole in new Control[] { _back, _front }) (whole.Position, whole.Size) = (new(left, top), new(wide, high));
        (_sheet.Position, _sheet.Size) = (new(left + wide * SheetIn, sheet), new(wide * (1 - 2 * SheetIn), top + high * .9f - sheet));
        (_hello.Position, _hello.Size) = (_sheet.Position + new Vector2(Sides, Above), new(TextWide(wide), _hello.HighAt(TextWide(wide))));
        float heart = high * HeartHigh;
        (_heart.Position, _heart.Size) = (new(left + (wide - heart * 1.15f) / 2, top + high * FrontMiddle - heart * .55f), new(heart * 1.15f, heart));
        Vector2 stamp = new(high * StampHigh * StampShape, high * StampHigh);
        (_stamp.Position, _stamp.Size) = (new(left + wide - stamp.X - high * .1f, top + high * (.95f - StampHigh)), stamp);
        (_face.Position, _face.Size) = (_stamp.Position + Field.Position * stamp, Field.Size * stamp);
        float words = _stamp.Position.X - left - high * .2f;
        (_read.Position, _read.Size) = (new(left + high * .1f, top + high * .66f), new(words, high * .28f));
    }

    /// <summary>The drawn sheet, its edges as wide as they were drawn however large it is.</summary>
    private sealed partial class SheetPiece(KitTools kit) : PictureBox(kit, "letters/sheet")
    {
        public override void _Draw() => LetterPaper.Draw(this, Shown, new(Vector2.Zero, Size));
    }

    /// <summary>What of the envelope lies before the sheet: everything below its V.</summary>
    private sealed partial class FrontPiece(KitTools kit) : PictureBox(kit, "letters/envelope")
    {
        private static readonly Vector2[] Shares = [new(0, FrontLeft), new(.5f, FrontMiddle), new(1, FrontRight), new(1, 1), new(0, 1)];

        public override void _Draw()
        {
            if (Shown?.Texture is { } open) DrawColoredPolygon((Vector2[])[.. Shares.Select(share => share * Size)], Colors.White, Shares, open);
        }
    }
}

/// <summary>The sheet a letter is written on.</summary>
internal static class LetterPaper
{
    /// <summary>So wide its drawn edge is.</summary>
    private const float Edge = 40, Printed = .5f;

    public static void Draw(CanvasItem on, Picture? sheet, Rect2 place)
    {
        if (sheet?.Texture is not { } open) return;
        float edge = Edge * Printed;
        Vector2 whole = sheet.Size;
        ReadOnlySpan<float> fromX = [0, Edge, whole.X - Edge, whole.X], fromY = [0, Edge, whole.Y - Edge, whole.Y];
        ReadOnlySpan<float> toX = [place.Position.X, place.Position.X + edge, place.End.X - edge, place.End.X], toY = [place.Position.Y, place.Position.Y + edge, place.End.Y - edge, place.End.Y];
        for (int piece = 0; piece < 9; piece++)
        {
            (int row, int column) = (piece / 3, piece % 3);
            Rect2 from = new(fromX[column], fromY[row], fromX[column + 1] - fromX[column], fromY[row + 1] - fromY[row]);
            Rect2 to = new(toX[column], toY[row], toX[column + 1] - toX[column], toY[row + 1] - toY[row]);
            on.DrawTextureRectRegion(open, to, sheet.Piece(from));
        }
    }
}
