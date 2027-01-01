using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>A boss has the one great bar in the middle, his name on a ribbon over it. When he falls for good it breaks (pictures midquest-4 and 5).</summary>
internal sealed partial class BossBar : Node2D
{
    private const float Wide = 820, High = 30, Down = 214, RibbonHigh = 46, Ends = 88, Above = 9.8f, Whole = 48.3f;
    private const int Shards = 34, Parts = 8, Letters = 28;
    private static readonly Color Gold = new("#e3b04a"), Bright = new("#ffe9a0"), Blood = new("#cf2a24"), Shield = new("#3f9bea"), Lost = new("#ffd23e");
    private readonly string _name;
    private readonly Ornament _frame, _ribbon;
    private readonly Inlay _pieces;
    private float _lit = 1, _broken;

    public BossBar(KitTools kit, string name)
    {
        (_name, Position, _pieces) = (name, new(BattleStage.Wide / 2, Down), new(kit, "boss-bar", QueueRedraw));
        float half = Type.Of(Weight.Heavy).GetStringSize(name, fontSize: Letters).X / 2 + 44;
        AddChild(_frame = new(kit, "boss-bar") { Position = new(-Wide / 2 - Ends, -High / 2 - Above), Size = new(Wide + 2 * Ends, Whole), ShowBehindParent = true });
        AddChild(_ribbon = new(kit, "ribbon-small") { Position = new(-half, -High / 2 - RibbonHigh - 6), Size = new(2 * half, RibbonHigh), ShowBehindParent = true });
    }

    public override void _ExitTree() => _pieces.Dispose();

    /// <summary>0: it is in the middle, 1: at the right (picture midquest-5).</summary>
    public float Aside { set => Position = new(BattleStage.Wide / 2 + 430 * value * (2 - value), Down); }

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
            (_frame.Visible, _ribbon.Visible) = (value <= 0, value <= 0);
            (_broken, Modulate) = (value, new(1, 1, 1, 1 - Math.Clamp((value - .7f) / .3f, 0, 1)));
            QueueRedraw();
        }
    }

    public override void _Draw()
    {
        if (_broken > 0)
        {
            Break();
            return;
        }
        float left = -Wide / 2, hp = Stands.Share, blue = Math.Min(hp, 1 - Stands.Shielded);
        Fill(hp, _lit, Lost);
        Fill(0, hp, Blood);
        Fill(blue, blue + Stands.Shielded, Shield);
        DrawRect(new(left, -High / 2 + 3, Wide * hp, 7), new(1, 1, 1, .25f));
        Font font = Type.Of(Weight.Heavy);
        float half = font.GetStringSize(_name, fontSize: Letters).X / 2 + 26;
        Vector2 at = new(-half, -High / 2 - RibbonHigh / 2 + 3);
        DrawStringOutline(font, at, _name, HorizontalAlignment.Center, half * 2, Letters, 8, Colours.Ink);
        DrawString(font, at, _name, HorizontalAlignment.Center, half * 2, Letters, Colours.OnDark);

        void Fill(float from, float to, Color colour)
        {
            if (to > from) DrawRect(new(left + Wide * from, -High / 2, Wide * (to - from), High), colour);
        }
    }

    /// <summary>The frame bursts: its parts turn and drop away from each other, with jagged ends, and gold flies off. His name falls with them.</summary>
    private void Break()
    {
        float gone = 1 - MathF.Pow(1 - Math.Min(1, _broken * 1.25f), 2), all = Wide + 2 * Ends, each = all / Parts;
        for (int part = 0; part < Parts; part++)
        {
            float middle = (part + .5f) * each - all / 2, away = middle / (all / 2), thrown = part * 37 % 11 / 11f - .5f;
            DrawSetTransform(new(middle + away * 90 * gone + thrown * 30 * gone, (part % 2 == 0 ? -34 : 22) * gone + 190 * gone * gone * (.6f + Math.Abs(thrown))), (thrown * 2.2f + away * .5f) * gone);
            // Each has its share of the drawn frame.
            _pieces.Part(this, new(-each / 2 - 3, -Whole / 2, each + 6, Whole), new(_pieces.Whole.X * part / Parts, 0, _pieces.Whole.X / Parts, _pieces.Whole.Y));
        }
        DrawSetTransform(Vector2.Zero);
        for (int shard = 0; shard < Shards; shard++)
        {
            float from = (shard + .5f) / Shards - .5f, side = shard % 2 == 0 ? -1 : 1, turn = shard * 1.7f + gone * (3 + shard % 4), size = 13 + shard * 5 % 19;
            Vector2 at = new(from * Wide * (1 + .45f * gone), side * (High / 2 + gone * (70 + shard * 37 % 120)) + gone * gone * 150);
            Vector2[] piece = [at + Vector2.FromAngle(turn) * size, at + Vector2.FromAngle(turn + 2.3f) * size * .7f, at + Vector2.FromAngle(turn + 4.1f) * size * .9f];
            DrawColoredPolygon(piece, shard % 3 == 0 ? Bright : Gold);
            DrawPolyline([.. piece, piece[0]], Colours.Ink, 2, antialiased: true);
        }
    }
}
