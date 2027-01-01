using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>"Quest complete" in gold on a red ribbon, above every face (picture midquest-11).</summary>
internal sealed partial class WonRibbon(string says) : Node2D
{
    private const float High = 112, Beside = 128, Down = 236, Tail = 78, Notch = 34;
    private const int Letters = 74;
    private static readonly Color Cloth = new("#a8231c"), Fold = new("#6f130f"), Gold = new("#ffd97a");
    private readonly float _wide = Type.Of(Weight.Heavy).GetStringSize(says, fontSize: Letters).X + 2 * Beside;

    /// <summary>It is unrolled from its middle.</summary>
    public float In { set { field = value; QueueRedraw(); } get; }

    public override void _Draw()
    {
        float half = _wide / 2 * (1 - MathF.Pow(1 - In, 3));
        DrawSetTransform(new(BattleStage.Wide / 2, Down));
        foreach (int side in new[] { -1, 1 })
        {
            float end = side * (half + Tail), fold = side * (half - 24);
            DrawColoredPolygon([new(fold, -High / 2 + 20), new(end, -High / 2 + 20), new(end - side * Notch, 20), new(end, High / 2 + 20), new(fold, High / 2 + 20)], Fold);
        }
        Rect2 cloth = new(-half, -High / 2, half * 2, High);
        DrawRect(cloth.Grow(3), Colours.Ink);
        DrawRect(cloth, Cloth);
        DrawRect(new(cloth.Position + new Vector2(0, 8), new(cloth.Size.X, 3)), Gold);
        DrawRect(new(cloth.Position + new Vector2(0, High - 11), new(cloth.Size.X, 3)), Gold);
        if (In < 1) return;
        Font font = Type.Of(Weight.Heavy);
        Vector2 at = new(-_wide / 2 + Beside, Letters * .36f);
        DrawStringOutline(font, at, says, fontSize: Letters, size: 10, modulate: Fold);
        DrawString(font, at, says, fontSize: Letters, modulate: Gold);
        foreach (int side in new[] { -1, 1 })
            for (int leaf = 0; leaf < 5; leaf++)
            {
                Vector2 stem = new(side * (_wide / 2 - Beside * .55f + MathF.Sin(leaf * .6f) * 9), 30 - leaf * 15);
                foreach (int out_ in new[] { -1, 1 }) DrawColoredPolygon([stem, stem + new Vector2(out_ * 9, -13), stem + new Vector2(out_ * 20, -17), stem + new Vector2(out_ * 15, -4)], Gold);
            }
    }
}
