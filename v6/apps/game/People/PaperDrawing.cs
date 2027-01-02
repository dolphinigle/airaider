using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.People;

/// <summary>The woodcut behind the facts on somebody's own paper: one for each people, gender and skill or way of fighting (D-1103 points 2630, 4241), in the colours of their clothes.</summary>
internal sealed partial class PaperDrawing : Control
{
    private const float Tint = .04f;
    private readonly PictureBox _drawing;
    private readonly ShaderMaterial _look;
    private Color _paper = Colours.Paper;

    public PaperDrawing(KitTools kit)
    {
        (MouseFilter, ClipContents) = (MouseFilterEnum.Ignore, true);
        _look = new() { Shader = Shaders.Woodcut };
        _drawing = new(kit, "paper/drawings/westerner-man/bow", fills: true) { Material = _look };
        AddChild(_drawing);
        Resized += Lay;
    }

    /// <summary>The paper under the words, for what glows behind them.</summary>
    public Color Paper => _paper;

    public void Show(PersonPageView page)
    {
        PaperInks inks = PaperInks.Of(page.Colours);
        _paper = Colours.Paper.Lerp(inks.First, Tint);
        foreach ((string name, Color ink) in new[] { ("first", inks.First), ("second", inks.Second), ("third", inks.Third) }) _look.SetShaderParameter(name, ink * _paper);
        _drawing.Key = $"paper/drawings/{Signs.DrawingOf(page)}";
        QueueRedraw();
    }

    public override void _Ready() => Lay();

    public override void _Draw() => DrawRect(new(Vector2.Zero, Size), _paper);

    /// <summary>It is square and grows from its foot: what is over the paper's upper or left edge is cut off.</summary>
    private void Lay()
    {
        float side = Math.Max(Size.X, Size.Y);
        (_drawing.Position, _drawing.Size) = (Size - new Vector2(side, side), new(side, side));
    }
}
