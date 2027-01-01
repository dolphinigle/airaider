using Godot;
using Misfits.Core;
using Misfits.Fight;
using Misfits.Game.Kit;
using Side = Misfits.Fight.Side;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Battle;

/// <summary>
/// The number over whoever is struck, larger the harder the blow, edged in the colour of its damage; CRIT above it, and a ribbon across its corner when they
/// are weak to it or resist it (accepted: D-1103 points 3352, 3398, from experiments/E-0716).
/// </summary>
internal sealed partial class HitNumbers(KitTools kit, BattleStage stage) : Node2D
{
    // The accepted page is 1600 wide, this stage 1920.
    private const float OfPage = BattleStage.Wide / 1600, Tilt = -.09f, RibbonTilt = .38f;
    private const double Great = 1.15, Small = .8, Fades = .24, RibbonAfter = .07, RibbonPops = .13;
    private const float Crit = 205, CritResisted = 170, Weak = 132, Plain = 104, Resisted = 84, Least = 62;
    private static readonly Color Ink = new("#17100c"), White = new("#ffffff"), Paper = new("#fffaf2"), Green = new("#2c8a37"), Red = new("#b52a20"), Heals = new("#4fae3a");

    /// <param name="word">CRIT. None: a plain blow.</param>
    private sealed class One(string text, Vector2 at, float size, Color rim, string? word, Match match)
    {
        public string Text => text;
        public Vector2 At => at;
        public float Size => size;
        public Color Rim => rim;
        public string? Word => word;
        public Match Match => match;
        public double Age { get; set; }
        public double Lasts => word is null ? Small : Great;
    }

    private readonly List<One> _all = [];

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
        // Beside the one before it, if that is still there.
        int there = _all.Count(other => Math.Abs(other.At.X - one.Position.X) < 120 && other.Age < .5);
        Vector2 at = one.PointOf("chest") - new Vector2(0, 70 * OfPage + there * Plain * .8f);
        _all.Add(new(text, new(at.X + (who.Side == Side.Squad ? -1 : 1) * 24, Math.Max(at.Y, 330)), size * OfPage * .78f, rim, word, match));
    }

    private void Print(One one)
    {
        float age = (float)one.Age, pops = 1 + (one.Word is null ? .3f : .42f) * (1 - Ease(age / .1f)), clear = Math.Clamp((float)((one.Lasts - one.Age) / Fades), 0, 1), up = one.Word is null ? 46 * Ease(age / .6f) : 0;
        Vector2 at = one.At - new Vector2(0, up);
        DrawSetTransform(at, Tilt, new(pops, pops));
        float wide = Letters(one.Text, one.Size, 0, one.Rim, clear), wordWide = one.Word is { } word ? Letters(word, one.Size * .4f, -one.Size * .86f, one.Rim, clear) : 0;
        if (one.Match != Match.Usual && one.Age > RibbonAfter) Ribbon(one, at, wide, wordWide, clear);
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

    /// <summary>Across the number's top right corner, running down to the right; it covers a corner of the last digit and nothing else.</summary>
    private void Ribbon(One one, Vector2 number, float wide, float wordWide, float clear)
    {
        bool isWeak = one.Match == Match.Weak;
        string word = kit.Book.Say(Line.Of(isWeak ? "battle/weak" : "battle/resisted"));
        Font font = Type.Of(Weight.Heavy);
        float size = (one.Word is null ? isWeak ? 40 : 36 : 52) * OfPage * .78f, text = font.GetStringSize(word, fontSize: (int)size).X, arrow = size * .62f, length = text + arrow + size * 1.05f, high = size * 1.34f, slant = size * .24f;
        float pops = 1 + .7f * (1 - Ease((float)((one.Age - RibbonAfter) / RibbonPops)));
        Vector2 corner = new(Math.Max(wide / 2 - one.Size * .22f, wordWide / 2 + size * .62f), -one.Size * (one.Word is null ? .92f : .84f));
        Vector2 middle = number + new Vector2(corner.X + corner.Y * .09f, corner.Y - corner.X * .09f) + new Vector2(length / 2, 0).Rotated(RibbonTilt);
        DrawSetTransform(middle, RibbonTilt, new(pops, pops));
        Plate(size * .2f, Paper);
        Plate(size * .11f, Ink);
        Plate(0, isWeak ? Green : Red);
        float left = -length / 2 + size * .34f + arrow / 2, tall = (isWeak ? 1 : -1) * size * .33f;
        DrawColoredPolygon([new(left, -tall), new(left + arrow / 2, tall), new(left - arrow / 2, tall)], Paper with { A = clear });
        Vector2 at = new(left + arrow / 2 + size * .22f, size * .36f);
        DrawStringOutline(font, at, word, fontSize: (int)size, size: (int)(size * .13f), modulate: Ink with { A = clear });
        DrawString(font, at, word, fontSize: (int)size, modulate: White with { A = clear });

        void Plate(float grown, Color colour) => DrawColoredPolygon([new(-length / 2 + slant - grown * 1.25f, -high / 2 - grown), new(length / 2 + slant + grown * .8f, -high / 2 - grown),
            new(length / 2 - slant + grown * 1.25f, high / 2 + grown), new(-length / 2 - slant - grown * .8f, high / 2 + grown)], colour with { A = clear });
    }

    private static float Ease(float share) => 1 - MathF.Pow(1 - Math.Clamp(share, 0, 1), 3);
}
