using Godot;
using Misfits.Game.Kit;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>A boss has the one great bar in the middle, his name on a ribbon over it. When he falls for good it breaks (pictures midquest-4 and 5).</summary>
internal sealed partial class BossBar : Node2D
{
    private const float Wide = 820, High = 30, Point = 22, Down = 214, RibbonHigh = 40;
    private const int Shards = 34, Letters = 28;
    private static readonly Color Gold = new("#e3b04a"), Bright = new("#ffe9a0"), Deep = new("#2a0c10"), Blood = new("#cf2a24"), Shield = new("#3f9bea"), Lost = new("#ffd23e"), Cloth = new("#8e1d1c");
    private readonly string _name;
    private float _lit = 1, _broken;

    public BossBar(string name) => (_name, Position) = (name, new(BattleStage.Wide / 2, Down));

    public Vital Stands { private get; set; }

    /// <param name="seconds">As fast as the fight is shown.</param>
    public void Pass(double seconds)
    {
        _lit = Math.Max(Stands.Share, _lit - (float)seconds * .55f);
        QueueRedraw();
    }

    /// <summary>0: it is whole, 1: its pieces are gone.</summary>
    public float Broken
    {
        get => _broken;
        set
        {
            (_broken, Modulate) = (value, new(1, 1, 1, 1 - Math.Clamp((value - .7f) / .3f, 0, 1)));
            QueueRedraw();
        }
    }

    public override void _Draw()
    {
        Bar(7, Colours.Ink);
        Bar(4, Gold);
        Bar(0, Deep);
        float left = -Wide / 2, hp = Stands.Share, blue = Math.Min(hp, 1 - Stands.Shielded);
        Fill(hp, _lit, Lost);
        Fill(0, hp, Blood);
        Fill(blue, blue + Stands.Shielded, Shield);
        DrawRect(new(left, -High / 2 + 3, Wide * hp, 7), new(1, 1, 1, .25f));
        if (_broken > 0) Break();
        Font font = Type.Of(Weight.Heavy);
        float half = font.GetStringSize(_name, fontSize: Letters).X / 2 + 26, up = -High / 2 - RibbonHigh - 2;
        Ribbon(half + 5, 4, Gold);
        Ribbon(half, 0, Cloth);
        Vector2 at = new(-half, up + RibbonHigh / 2 + 10);
        DrawStringOutline(font, at, _name, HorizontalAlignment.Center, half * 2, Letters, 8, Colours.Ink);
        DrawString(font, at, _name, HorizontalAlignment.Center, half * 2, Letters, Colours.OnDark);

        void Fill(float from, float to, Color colour)
        {
            if (to > from) DrawRect(new(left + Wide * from, -High / 2, Wide * (to - from), High), colour);
        }

        void Bar(float more, Color colour) => DrawColoredPolygon([new(-Wide / 2, -High / 2 - more), new(Wide / 2, -High / 2 - more), new(Wide / 2 + Point + more, 0), new(Wide / 2, High / 2 + more), new(-Wide / 2, High / 2 + more), new(-Wide / 2 - Point - more, 0)], colour);

        void Ribbon(float of, float more, Color colour) => DrawColoredPolygon([new(-of, up - more), new(of, up - more), new(of + 16 + more, up + RibbonHigh / 2), new(of, up + RibbonHigh + more), new(-of, up + RibbonHigh + more), new(-of - 16 - more, up + RibbonHigh / 2)], colour);
    }

    private void Break()
    {
        float gone = 1 - MathF.Pow(1 - _broken, 2);
        for (int shard = 0; shard < Shards; shard++)
        {
            float from = (shard + .5f) / Shards - .5f, side = shard % 2 == 0 ? -1 : 1, turn = shard * 1.7f + gone * (3 + shard % 4);
            Vector2 at = new(from * Wide * (1 + .25f * gone), side * (High / 2 + gone * (50 + shard * 37 % 90)) + gone * gone * 130);
            float size = 15 + shard * 5 % 21;
            DrawColoredPolygon([at + Vector2.FromAngle(turn) * size, at + Vector2.FromAngle(turn + 2.3f) * size * .7f, at + Vector2.FromAngle(turn + 4.1f) * size * .9f], shard % 3 == 0 ? Bright : Gold);
        }
    }
}
