using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Playback;

/// <summary>Somebody's face, cut to a round or a rounded place.</summary>
internal sealed partial class Clipped : Control
{
    private readonly float _round;
    private readonly PictureBox _face;

    /// <param name="round">Of its corners. Half its width: it is a circle.</param>
    public Clipped(KitTools kit, string look, Vector2 size, float round)
    {
        (_round, Size, CustomMinimumSize, MouseFilter, ClipChildren) = (round, size, size, MouseFilterEnum.Ignore, ClipChildrenMode.AndDraw);
        AddChild(_face = new(kit, $"people/{look}/face-1", fills: true) { Size = size });
    }

    public bool IsGrey { set => _face.Material = value ? Colours.Locked : null; }

    public override void _Draw()
    {
        StyleBoxFlat ground = new() { BgColor = Colours.Sunk, AntiAliasing = true };
        ground.SetCornerRadiusAll((int)_round);
        DrawStyleBox(ground, new(Vector2.Zero, Size));
    }
}
