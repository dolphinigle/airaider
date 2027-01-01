using Godot;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>
/// A check over the heads of all: who tries it with which skill against which, the roll that heats a bar of iron from the left, and what is at stake. Past the
/// gold line it is passed, so the line stands the nearer the better the chance is (D-1103 point 2117; pictures midquest-2, 9 and 10).
/// </summary>
internal sealed partial class CheckBand : Control
{
    private const float Left = 237, Top = 166, Wide = 1449, High = 156, Face = 116, BarHigh = 44;
    private static readonly Color Iron = new("#4a4754"), Cold = new("#33303c"), Heat = new("#ff8a1e"), Glow = new("#ffc94a"), Spark = new("#fff3c4"), Rim = new("#a9763f"), Bad = new("#ff3b2e"), Good = new("#8fe04a");
    private readonly Rect2 _bar = new(470, 84, 690, BarHigh);
    private readonly KitTools _kit;
    private readonly string _chance, _failed;
    private readonly float _line;
    private readonly Star _star;
    private bool? _isPassed;
    private float _age;

    public CheckBand(KitTools kit, GoerView who, CheckStop stop, Line skill, Control stake)
    {
        (_kit, _star, _line, _chance, MouseFilter) = (kit, who.Star, 1 - (float)stop.Chance.Parts / Share.Whole, NoticeCard.Percent(stop.Chance), MouseFilterEnum.Ignore);
        _failed = kit.Book.Say(Line.Of("playback/failed"));
        (Position, Size) = (new(Left, Top), new(Wide, High));
        AddChild(new Clipped(kit, who.Look.Name, new(Face, Face), 12) { Position = new(58, (High - Face) / 2) });
        AddChild(new Words(kit, skill, TextSize.Heading, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, Position = new(196, 24), Size = new(228, 46) });
        bool isBetter = stop.Level >= Amount.Of(stop.Against);
        string level = Numbers.Rounded(stop.Level), against = kit.Book.Say(Line.Of("playback/against")), other = $"{stop.Against}";
        float at = 204;
        Write(level, TextSize.Title, isBetter ? Good : Colours.ShortOnDark);
        Write(against, TextSize.Strong, new("#e0c3a4"));
        Write(other, TextSize.Title, Colours.OnDark);
        AddChild(new Words(kit, Line.Of("playback/at-stake"), TextSize.Strong, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(1184, 24), Size = new(124, 42) });
        AddChild(stake);
        stake.Position = new Vector2(1324, (High - stake.Size.Y) / 2);

        void Write(string text, TextSize size, Color ink)
        {
            float wide = Words.WidthOf(text, size, Weight.Heavy);
            AddChild(new Words(text, size, Weight.Heavy) { Ink = ink, Position = new(at, 74), Size = new(wide, 58) });
            at += wide + 14;
        }
    }

    /// <summary>How far the roll has come: a share of the whole bar.</summary>
    public float Roll { set { field = value; QueueRedraw(); } get; }

    public void Ends(bool isPassed)
    {
        _isPassed = isPassed;
        QueueRedraw();
    }

    public override void _Process(double delta)
    {
        _age += (float)delta;
        if (Roll > 0) QueueRedraw();
    }

    public override void _Draw()
    {
        StyleBoxFlat plate = new() { BgColor = new(.1f, .075f, .13f, .84f), BorderColor = Rim with { A = .7f }, AntiAliasing = true };
        plate.SetBorderWidthAll(2);
        plate.SetCornerRadiusAll(54);
        DrawStyleBox(plate, new(Vector2.Zero, Size));
        RarityRim.Draw(this, new(58, (High - Face) / 2, Face, Face), _star, 5, 12);
        foreach (float at in new[] { 444f, 1180f }) DrawLine(new(at, 28), new(at, High - 28), Rim, 2);

        bool isCold = _isPassed == false;
        Box(_bar.Grow(4), Rim, BarHigh / 2 + 4);
        Box(_bar, Cold, BarHigh / 2);
        Box(_bar.Grow(-4), Iron, BarHigh / 2 - 4);
        float line = _bar.Position.X + _bar.Size.X * _line, tip = _bar.Position.X + Math.Max(BarHigh, _bar.Size.X * Roll);
        // Beyond the line lies what would be enough: gold as long as it can still be reached.
        Rect2 enough = new(line, _bar.Position.Y + 4, _bar.End.X - line - 4, BarHigh - 8);
        Box(enough, isCold ? new("#6b5620") : Heat.Lerp(Glow, .35f) with { A = .5f }, BarHigh / 2 - 4);
        if (Roll > 0 && !isCold)
        {
            Box(new(_bar.Position + new Vector2(4, 4), new(tip - _bar.Position.X - 4, BarHigh - 8)), Heat, BarHigh / 2 - 4);
            Box(new(_bar.Position + new Vector2(14, 9), new(Math.Max(4, tip - _bar.Position.X - 30), 10)), Glow, 5);
        }
        if (isCold) Cracks(tip);
        DrawLine(new(line, _bar.Position.Y - 13), new(line, _bar.End.Y + 13), Colours.Ink, 9);
        DrawLine(new(line, _bar.Position.Y - 12), new(line, _bar.End.Y + 12), Glow, 5);
        if (Roll > 0 && _isPassed is null) Sparks(new(tip, _bar.GetCenter().Y));

        Font font = Type.Of(Weight.Heavy, isSlanted: isCold);
        string says = isCold ? _failed : _isPassed == true ? _kit.Book.Say(Line.Of("playback/passed")) : _chance;
        int size = _isPassed is null ? (int)TextSize.Title : (int)TextSize.Key;
        Vector2 middle = new(_bar.Position.X, _bar.Position.Y - 22);
        if (isCold) DrawSetTransform(new(_bar.Position.X, middle.Y), -.045f);
        if (isCold) middle = new(0, 8);
        DrawStringOutline(font, middle, says, HorizontalAlignment.Center, _bar.Size.X, size, 12, Colours.Ink);
        DrawString(font, middle, says, HorizontalAlignment.Center, _bar.Size.X, size, _isPassed switch { true => Good, false => Bad, _ => Colours.OnDark });
    }

    /// <summary>The iron breaks where the heat died.</summary>
    private void Cracks(float tip)
    {
        Vector2 from = new(tip, _bar.GetCenter().Y);
        DrawCircle(from, 10, Bad, antialiased: true);
        for (int crack = 0; crack < 9; crack++)
        {
            float angle = crack * .7f + .2f, far = 46 + crack * 29 % 58;
            Vector2 bend = from + new Vector2(MathF.Cos(angle) * far * .6f, MathF.Sin(angle) * 9), end = bend + new Vector2(MathF.Cos(angle + .5f) * far * .7f, MathF.Sin(angle + .5f) * 9);
            DrawPolyline([from, bend, end], Colours.Ink, 3.5f, antialiased: true);
        }
        for (int puff = 0; puff < 4; puff++) DrawCircle(from + new Vector2(MathF.Sin(_age * 2 + puff) * 7, -20 - puff * 17 - _age * 6 % 14), 7 + puff * 3, new(.75f, .73f, .78f, .2f - puff * .04f), antialiased: true);
    }

    private void Sparks(Vector2 tip)
    {
        DrawCircle(tip, 27, Heat with { A = .35f }, antialiased: true);
        DrawCircle(tip, 13, Spark, antialiased: true);
        for (int spark = 0; spark < 12; spark++)
        {
            float life = (_age * 2.4f + spark * .083f) % 1, angle = -MathF.PI / 2 + ((spark * 47 % 100) / 50f - 1) * 1.1f, far = life * (46 + spark * 11 % 30);
            Vector2 at = tip + Vector2.FromAngle(angle) * far + new Vector2(0, life * life * 34);
            DrawLine(at, at - Vector2.FromAngle(angle) * 9 * (1 - life), Glow with { A = 1 - life }, 3, antialiased: true);
        }
    }

    private void Box(Rect2 where, Color colour, float round)
    {
        if (where.Size.X <= 0) return;
        StyleBoxFlat box = new() { BgColor = colour, AntiAliasing = true };
        box.SetCornerRadiusAll((int)Math.Min(round, where.Size.X / 2));
        DrawStyleBox(box, where);
    }
}
