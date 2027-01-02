using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>Somebody's face, cut to a round or a rounded place.</summary>
internal sealed partial class Clipped : Control
{
    private static readonly Shader Corners = GD.Load<Shader>("res://Playback/clipped.gdshader");
    private readonly StyleBoxFlat? _ground;
    private readonly ShaderMaterial _cut = new() { Shader = Corners };

    /// <param name="round">Of its corners. Half its width: it is a circle.</param>
    /// <param name="hasGround">Paper behind it. Otherwise it is cut out, and what lies there is seen around it.</param>
    /// <param name="expression">How they look (Faces.Painted). None: as always.</param>
    public Clipped(KitTools kit, string look, Vector2 size, float round, bool hasGround = true, string? expression = null)
    {
        (Size, CustomMinimumSize, MouseFilter) = (size, size, MouseFilterEnum.Ignore);
        _cut.SetShaderParameter("size", size);
        _cut.SetShaderParameter("round_by", round);
        if (hasGround)
        {
            _ground = new() { BgColor = Colours.Sunk, AntiAliasing = true };
            _ground.SetCornerRadiusAll((int)round);
        }
        AddChild(new PictureBox(kit, Faces.Painted(look, expression), fills: true) { Size = size, Material = _cut });
    }

    public bool IsGrey { set => _cut.SetShaderParameter("is_grey", value); }

    public override void _Draw()
    {
        if (_ground is not null) DrawStyleBox(_ground, new(Vector2.Zero, Size));
    }
}
