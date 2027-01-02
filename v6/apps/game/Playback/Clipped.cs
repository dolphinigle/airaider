using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>Somebody's face, cut to a round or a rounded place.</summary>
internal sealed partial class Clipped : Control
{
    private readonly float _round;
    private readonly bool _hasGround;
    private readonly PictureBox _face;

    /// <param name="round">Of its corners. Half its width: it is a circle.</param>
    /// <param name="hasGround">Paper behind it. Otherwise it is cut out, and what lies there is seen around it.</param>
    /// <param name="expression">How they look (Faces.Painted). None: as always.</param>
    public Clipped(KitTools kit, string look, Vector2 size, float round, bool hasGround = true, string? expression = null)
    {
        (_round, _hasGround, Size, CustomMinimumSize, MouseFilter, ClipChildren) = (round, hasGround, size, size, MouseFilterEnum.Ignore, hasGround ? ClipChildrenMode.AndDraw : ClipChildrenMode.Only);
        AddChild(_face = new(kit, Faces.Painted(look, expression), fills: true) { Size = size });
    }

    public bool IsGrey { set => _face.Material = value ? Colours.Locked : null; }

    public override void _Draw()
    {
        StyleBoxFlat ground = new() { BgColor = _hasGround ? Colours.Sunk : Colors.White, AntiAliasing = true };
        ground.SetCornerRadiusAll((int)_round);
        DrawStyleBox(ground, new(Vector2.Zero, Size));
    }
}
