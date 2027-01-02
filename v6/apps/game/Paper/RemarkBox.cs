using Godot;
using Misfits.Content;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Playback;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>Somebody's face, and beside it what they say.</summary>
internal sealed partial class RemarkBox : Control
{
    private const float Near = 20, Tail = 13;
    private static readonly Vector2 Edge = new(18, 11);
    internal static readonly StyleBoxFlat Paper = Bubble();
    private readonly PictureBox _face;
    private readonly Words _says;
    private readonly float _side;

    /// <param name="by">Whose face.</param>
    /// <param name="side">How large the face is.</param>
    /// <param name="onLeft">It stands on nothing that can be pressed: a press on the face opens their page.</param>
    public RemarkBox(KitTools kit, RemarkView by, SpokenLine line, float side, TextSize letters = TextSize.Plain, bool onLeft = true)
    {
        (_side, MouseFilter) = (side, MouseFilterEnum.Ignore);
        AddChild(_face = new PictureBox(kit, Faces.Painted(by.Look.Name, line.Expression?.Name), fills: true) { Size = new(side, side) }.Meets(kit, by.Remark.By, onLeft));
        AddChild(_says = new(line.Says, letters, Weight.Bold) { Wraps = true });
        Resized += Place;
    }

    public float HighAt(float wide) => Math.Max(_side + 6, _says.HighAt(TextWide(wide)) + 2 * Edge.Y);

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    public override void _Draw()
    {
        DrawRect(new Rect2(_face.Position, _face.Size).Grow(3), Colours.Ink);
        // No wider than its words need.
        float wide = Math.Min(TextWide(Size.X), Words.WidthOf(_says.Text, TextSize.Strong, Weight.Bold)) + 2 * Edge.X, left = _side + Near, middle = Size.Y / 2;
        DrawStyleBox(Paper, new(left, _says.Position.Y - Edge.Y, wide, _says.Size.Y + 2 * Edge.Y));
        Vector2[] tail = [new(left + 3, middle - Tail * .7f), new(left - Tail, middle + 2), new(left + 3, middle + Tail * .7f)];
        DrawColoredPolygon(tail, Colours.Card);
        DrawPolyline(tail, Colours.Ink, 2.5f, true);
    }

    private void Place()
    {
        _face.Position = new(3, MathF.Round((Size.Y - _side) / 2));
        float high = _says.HighAt(TextWide(Size.X));
        (_says.Position, _says.Size) = (new(_side + Near + Edge.X, MathF.Round((Size.Y - high) / 2)), new(TextWide(Size.X), high));
        QueueRedraw();
    }

    private float TextWide(float wide) => wide - _side - Near - 2 * Edge.X;

    private static StyleBoxFlat Bubble()
    {
        StyleBoxFlat paper = new() { BgColor = Colours.Card, BorderColor = Colours.Ink, AntiAliasing = true };
        paper.SetBorderWidthAll(2);
        paper.SetCornerRadiusAll(15);
        return paper;
    }
}
