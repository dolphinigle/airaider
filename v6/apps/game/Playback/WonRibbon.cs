using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>Great words in gold on a red ribbon, above every face: "Quest Complete", "Combat Start!" (pictures midquest-11 and 17).</summary>
internal sealed partial class WonRibbon : Node2D
{
    // Of the drawn ribbon: its cloth lies between these heights, and its tails below.
    private const float High = 182, MiddleOfCloth = 102f / 240, Beside = 236;
    private const int Letters = 74;
    private static readonly Color Edge = new("#5a0d0c"), Gold = new("#ffd97a");
    private readonly string _says;
    private readonly float _wide;
    private readonly Ornament _cloth;

    /// <param name="down">Where the middle of its cloth is.</param>
    public WonRibbon(KitTools kit, string says, float down = 236)
    {
        (_says, _wide, Position) = (says, Type.Of(Weight.Heavy).GetStringSize(says, fontSize: Letters).X + 2 * Beside, new(BattleStage.Wide / 2, down));
        AddChild(_cloth = new(kit, "ribbon") { ShowBehindParent = true });
    }

    /// <summary>It is unrolled from its middle.</summary>
    public float In
    {
        set
        {
            field = value;
            float wide = _wide * (1 - MathF.Pow(1 - value, 3));
            (_cloth.Visible, _cloth.Size, _cloth.Position) = (wide > 8, new(wide, High), new(-wide / 2, -High * MiddleOfCloth));
            QueueRedraw();
        }
        get;
    }

    /// <summary>The words come from near by: 0, and lie on it: 1.</summary>
    public float Lands { set { field = value; QueueRedraw(); } get; } = 1;

    public override void _Draw()
    {
        if (In < 1) return;
        DrawSetTransform(Vector2.Zero, 0, Vector2.One * (1 + .35f * MathF.Pow(1 - Lands, 3)));
        Font font = Type.Of(Weight.Heavy);
        Vector2 at = new(-_wide / 2 + Beside, Letters * .36f);
        DrawStringOutline(font, at, _says, fontSize: Letters, size: 12, modulate: Edge);
        DrawString(font, at, _says, fontSize: Letters, modulate: Gold);
    }
}
