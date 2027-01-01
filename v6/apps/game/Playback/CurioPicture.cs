using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;
using Misfits.Quests;

namespace Misfits.Game.Playback;

/// <summary>A curio where the squad meets it, as it was and as it is when somebody has done with it.</summary>
internal sealed partial class CurioPicture : Node2D
{
    /// <summary>A point of its picture lies here on the stage's width; its foot stands where everybody stands (E-0676).</summary>
    private const float Stands = .74f, Widest = .6f * BattleStage.Wide, Person = 178;
    private readonly Picture _before, _after;
    private readonly Vector2 _size;
    private float _done;

    /// <param name="isPrize">There is something to win; otherwise it bars the way or threatens.</param>
    public CurioPicture(KitTools kit, string curio, CurioIs what, bool isPrize, float sharpness)
    {
        (_before, _after) = (Shown("before"), Shown("after"));
        float high = HighOf(what, isPrize) * Person * BattleStage.Centimetre;
        Vector2 whole = _before.Size;
        float scale = Math.Min(high / whole.Y, Widest / whole.X);
        (_size, Position, TextureFilter) = (whole * scale, new(Stands * BattleStage.Wide, BattleStage.Floor), TextureFilterEnum.LinearWithMipmaps);
        foreach (Picture one in new[] { _before, _after })
        {
            one.Drawn = scale * sharpness;
            one.Changed += QueueRedraw;
        }

        Picture Shown(string how) => kit.Pictures.Show($"curios/{curio}/{how}", sharpness);
    }

    /// <summary>Where whoever tries it stands.</summary>
    public float Left => Position.X - _size.X / 2;
    /// <summary>1: what it is afterwards.</summary>
    public float Done { set { _done = value; QueueRedraw(); } }

    public override void _ExitTree()
    {
        foreach (Picture one in new[] { _before, _after })
        {
            one.Changed -= QueueRedraw;
            one.Dispose();
        }
    }

    public override void _Draw()
    {
        Print(_before, 1 - _done);
        Print(_after, _done);

        void Print(Picture one, float clear)
        {
            if (clear <= 0 || one.Texture is not { } open) return;
            Vector2 size = (Vector2)one.Size * (_size.Y / _before.Size.Y);
            DrawTextureRect(open, new(-size.X / 2, -size.Y, size.X, size.Y), false, new(1, 1, 1, clear));
        }
    }

    // Nobody has measured the 4,680 curios of v6 yet: how high one of its kind is, in people (Claude's).
    private static float HighOf(CurioIs what, bool isPrize) => what switch { CurioIs.Person => 1, CurioIs.Animal => .8f, _ => isPrize ? .9f : 1.25f };
}
