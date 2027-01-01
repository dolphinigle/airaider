using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>A boss has the one great bar in the middle, his name on a ribbon over it. When he falls for good it breaks (pictures midquest-4 and 5).</summary>
internal sealed partial class BossBar : Node2D
{
    private const float Wide = 820, High = 34, Down = 214, RibbonHigh = 46, Ends = 100, Above = 11.1f, Whole = 54.7f, Rim = 9;
    private const int Splinters = 30, Parts = 11, Letters = 28;
    private static readonly Color Blood = new("#cf2a24"), Shield = new("#3f9bea"), Lost = new("#ffd23e");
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

    /// <summary>The frame bursts: jagged pieces that fitted each other turn and drop away, and splinters of its gold fly off. His name falls with them.</summary>
    private void Break()
    {
        float gone = 1 - MathF.Pow(1 - Math.Min(1, _broken * 1.25f), 2), all = Wide + 2 * Ends, large = Whole / _pieces.Whole.Y;
        for (int part = 0; part < Parts; part++)
        {
            Vector2[] of = [.. Crack(part), .. Crack(part + 1).Reverse()];
            float middle = (part + .5f) * all / Parts - all / 2, away = middle / (all / 2), thrown = part * 37 % 11 / 11f - .5f;
            DrawSetTransform(new(middle + away * 110 * gone + thrown * 40 * gone, (part % 2 == 0 ? -40 : 24) * gone + 190 * gone * gone * (.6f + Math.Abs(thrown))), (thrown * 2.6f + away * .5f) * gone);
            _pieces.Shard(this, [.. of.Select(point => new Vector2(point.X / _pieces.Whole.X * all - all / 2 - middle, point.Y * large - Whole / 2))], of);
        }
        DrawSetTransform(Vector2.Zero);
        for (int splinter = 0; splinter < Splinters; splinter++)
        {
            float from = (splinter + .5f) / Splinters, side = splinter % 2 == 0 ? -1 : 1, turn = splinter * 1.7f + gone * (3 + splinter % 4), size = 12 + splinter * 5 % 15;
            Vector2 at = new((from - .5f) * Wide * (1 + .45f * gone), side * (High / 2 + gone * (70 + splinter * 37 % 120)) + gone * gone * 150);
            // Broken out of the gold along its upper or lower edge.
            Vector2 gold = new(from * _pieces.Whole.X, side < 0 ? Rim : _pieces.Whole.Y - Rim);
            _pieces.Shard(this, [at + Vector2.FromAngle(turn) * size, at + Vector2.FromAngle(turn + 2.3f) * size * .6f, at + Vector2.FromAngle(turn + 4.1f) * size * .8f], [gold + new Vector2(-40, Rim - 2), gold + new Vector2(40, 0), gold + new Vector2(0, 2 - Rim)]);
        }
    }

    /// <summary>Where the frame cracks before this piece, from top to bottom, in the points of its picture.</summary>
    private Vector2[] Crack(int before)
    {
        float each = _pieces.Whole.X / Parts, at = before * each, bends = before is 0 or Parts ? 0 : each * .28f;
        return [.. Enumerable.Range(0, 5).Select(step => new Vector2(at + bends * ((before * 29 + step * 47) % 17 / 8f - 1), _pieces.Whole.Y * step / 4))];
    }
}
