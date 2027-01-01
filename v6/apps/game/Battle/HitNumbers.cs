using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Side = Misfits.Fight.Side;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>
/// The number over whoever is struck, larger the harder the blow, edged in the colour of its damage; CRIT above it, and a slip at its corner when they
/// are weak to it or resist it (accepted: D-1103 points 3352, 3398, from experiments/E-0716).
/// </summary>
internal sealed partial class HitNumbers(KitTools kit, BattleStage stage) : Node2D
{
    // The accepted page is 1600 wide, this stage 1920.
    private const float OfPage = BattleStage.Wide / 1600, Tilt = -.09f;
    private const double Great = 1.15, Small = .8, Fades = .24, SlipAfter = .07, SlipPops = .13;
    private const float Crit = 205, CritResisted = 170, Weak = 132, Plain = 104, Resisted = 84, Least = 62;
    /// <summary>How far a small one rises; and nothing is written over this.</summary>
    private const float Rises = 46, Highest = 110;
    private static readonly Color Ink = new("#17100c"), White = new("#ffffff"), Green = new("#46b54c"), Red = new("#dc4a3a"), Heals = new("#4fae3a");

    /// <param name="word">CRIT. None: a plain blow.</param>
    private sealed class One(string text, Vector2 at, float size, Color rim, string? word, Match match)
    {
        public string Text => text;
        public Vector2 At { get; set; } = at;
        public float Size => size;
        public Color Rim => rim;
        public string? Word => word;
        public Match Match => match;
        /// <summary>From its line to its top: with the word over it, and with the way a small one rises.</summary>
        public float High => word is null ? size * .75f + Rises : size * 1.25f;
        public double Age { get; set; }
        public double Lasts => word is null ? Small : Great;
    }

    private readonly List<One> _all = [];
    private Inlay? _slip;

    public override void _EnterTree() => (_slip, TextureFilter) = (new(kit, "slip", QueueRedraw), TextureFilterEnum.LinearWithMipmaps);

    public override void _ExitTree() => _slip?.Dispose();

    public void Take(Shown shown)
    {
        if (shown.Part != ShownPart.Lands) return;
        switch (shown.Blow)
        {
            case Acted { Struck.Count: > 0 } acted: Hit(acted.Struck[shown.Number], Element.Of(acted.Element?.Name), acted.IsCritical); break;
            case BombThrown { Struck.Count: > 0 } bomb: Hit(bomb.Struck[shown.Number], Element.Of(bomb.Element.Name), isCritical: false); break;
            case Healed healed when healed.Hp >= Amount.Of(1): Say($"+{Numbers.Rounded(healed.Hp)}", healed.Who, Least, Heals); break;
            case Ticked ticked: Say(Numbers.Rounded(ticked.Damage), ticked.Who, Least, new("#6d8f1f")); break;
            case StruckBack back: Say(Numbers.Rounded(back.Damage), back.Who, Least, Element.Of("physical").Deep); break;
        }
    }

    public void Pass(double seconds)
    {
        if (_all.Count == 0) return;
        foreach (One one in _all) one.Age += seconds;
        _all.RemoveAll(one => one.Age > one.Lasts);
        QueueRedraw();
    }

    public override void _Draw()
    {
        foreach (One one in _all) Print(one);
    }

    /// <summary>Over those still to be read there, or, where the stage ends above them, under them.</summary>
    /// <param name="line">Where it would stand if it were alone.</param>
    public static float Free(float line, float high, IReadOnlyList<(float Top, float Line)> there)
    {
        if (!there.Any(other => other.Top < line && other.Line > line - high)) return line;
        float over = there.Min(other => other.Top);
        return over - high >= Highest ? over : there.Max(other => other.Line) + high;
    }

    private void Hit(Struck struck, Element element, bool isCritical)
    {
        float size = (isCritical, struck.Match) switch
        {
            (true, Match.Resisted) => CritResisted,
            (true, _) => Crit,
            (_, Match.Weak) => Weak,
            (_, Match.Resisted) => Resisted,
            _ => Plain,
        };
        Say(Numbers.Rounded(struck.Damage), struck.Who, size, element.Name == "physical" ? element.Deep : element.Full, isCritical ? kit.Book.Say(Line.Of("battle/critical")) : null, struck.Match);
    }

    private void Say(string text, Who who, float size, Color rim, string? word = null, Match match = Match.Usual)
    {
        Actor one = stage[who];
        Vector2 at = one.PointOf(one.IsHuge ? "head" : "chest") - new Vector2(0, 70 * OfPage);
        One said = new(text, new(at.X + (who.Side == Side.Squad ? -1 : 1) * 24, Math.Max(at.Y, 330)), size * OfPage * .78f, rim, word, match);
        said.At = said.At with { Y = Free(said.At.Y, said.High, [.. _all.Where(other => Math.Abs(other.At.X - said.At.X) < 120).Select(other => (other.At.Y - other.High, other.At.Y))]) };
        _all.Add(said);
    }

    private void Print(One one)
    {
        float age = (float)one.Age, pops = 1 + (one.Word is null ? .3f : .42f) * (1 - Ease(age / .1f)), clear = Math.Clamp((float)((one.Lasts - one.Age) / Fades), 0, 1), up = one.Word is null ? Rises * Ease(age / .6f) : 0;
        Vector2 at = one.At - new Vector2(0, up);
        DrawSetTransform(at, Tilt, new(pops, pops));
        float wide = Letters(one.Text, one.Size, 0, one.Rim, clear), wordWide = one.Word is { } word ? Letters(word, one.Size * .4f, -one.Size * .86f, one.Rim, clear) : 0;
        if (one.Match != Match.Usual && one.Age > SlipAfter) Slip(one, at, wide, wordWide, clear);
        DrawSetTransform(Vector2.Zero);
    }

    /// <summary>In the middle over a line, white, with an ink edge and one of its damage's colour.</summary>
    private float Letters(string text, float size, float down, Color rim, float clear)
    {
        Font font = Type.Of(Weight.Heavy);
        int tall = (int)size;
        float wide = font.GetStringSize(text, fontSize: tall).X;
        Vector2 at = new(-wide / 2, down);
        DrawStringOutline(font, at, text, fontSize: tall, size: (int)(size * .3f), modulate: rim with { A = clear });
        DrawStringOutline(font, at, text, fontSize: tall, size: (int)(size * .17f), modulate: Ink with { A = clear });
        DrawString(font, at, text, fontSize: tall, modulate: White with { A = clear });
        return wide;
    }

    /// <summary>A straight torn slip, dyed, beside the number's top right corner (D-1103 point 4335; before that it ran down slanted, point 3398).</summary>
    private void Slip(One one, Vector2 number, float wide, float wordWide, float clear)
    {
        bool isWeak = one.Match == Match.Weak;
        string word = kit.Book.Say(Line.Of(isWeak ? "battle/weak" : "battle/resisted"));
        Font font = Type.Of(Weight.Heavy);
        float size = (one.Word is null ? isWeak ? 40 : 36 : 52) * OfPage * .78f, text = font.GetStringSize(word, fontSize: (int)size).X, arrow = size * .62f, length = text + arrow + size * 1.5f, high = size * 1.6f;
        float pops = 1 + .7f * (1 - Ease((float)((one.Age - SlipAfter) / SlipPops)));
        Vector2 middle = number + new Vector2(Math.Max(wide / 2 - one.Size * .22f, wordWide / 2 + size * .62f) + length / 2, -one.Size * (one.Word is null ? .92f : .84f));
        DrawSetTransform(middle, 0, new(pops, pops));
        _slip?.Draw(this, new(-length / 2, -high / 2, length, high), (isWeak ? Green : Red) with { A = clear });
        float left = -length / 2 + size * .6f + arrow / 2, tall = (isWeak ? 1 : -1) * size * .33f;
        DrawColoredPolygon([new(left, -tall), new(left + arrow / 2, tall), new(left - arrow / 2, tall)], White with { A = clear });
        Vector2 at = new(left + arrow / 2 + size * .22f, size * .36f);
        DrawStringOutline(font, at, word, fontSize: (int)size, size: (int)(size * .2f), modulate: Ink with { A = clear });
        DrawString(font, at, word, fontSize: (int)size, modulate: White with { A = clear });
    }

    private static float Ease(float share) => Curves.Lands(Math.Clamp(share, 0, 1));
}
