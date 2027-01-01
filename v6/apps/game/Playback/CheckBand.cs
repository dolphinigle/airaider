using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;
using Type = Misfits.Game.Kit.Type;

namespace Misfits.Game.Playback;

/// <summary>
/// A check over the heads of all: who tries it with which skill against which, a bar, and what is at stake. A spark runs along the bar from the left: up to the
/// gold line it is cold iron, beyond it fire, and there it is passed, so the fire is as long as the chance is good (D-1103 point 2117; pictures midquest-2, 9 and 10).
/// </summary>
internal sealed partial class CheckBand : Control
{
    private const float Left = 237, Top = 166, Wide = 1449, High = 156, Face = 116, BarHigh = 43, CardShare = .8f;
    private static readonly Color Heat = new("#ff8a1e"), Glow = new("#ffc94a"), Spark = new("#fff3c4"), Bad = new("#ff3b2e"), Good = new("#8fe04a");
    private static readonly Rect2 Bar = new(463, 80, 652, BarHigh);
    private static readonly Shader Shader_ = GD.Load<Shader>("res://Playback/check_bar.gdshader");
    private readonly ShaderMaterial _look = new() { Shader = Shader_ };
    private readonly KitTools _kit;
    private readonly string _chance, _failed;
    private readonly float _line;
    private bool? _isPassed;
    private float _age;

    public CheckBand(KitTools kit, GoerView who, CheckStop stop, Line skill, Control stake)
    {
        (_kit, _line, _chance, MouseFilter) = (kit, 1 - (float)stop.Chance.Parts / Share.Whole, NoticeCard.Percent(stop.Chance), MouseFilterEnum.Ignore);
        _failed = kit.Book.Say(Line.Of("playback/failed"));
        (Position, Size) = (new(Left, Top), new(Wide, High));
        AddChild(new Ornament(kit, "band") { Size = Size });
        AddChild(new RarityFace(kit, who.Look.Name, who.Star, new(Face, Face)) { Position = new(58, (High - Face) / 2) });
        foreach (float split in new[] { 432f, 1138f }) AddChild(new Ornament(kit, "divider") { Position = new(split, 22), Size = new(8, High - 44) });
        // The rod of iron lies in its frame, which is drawn around it.
        AddChild(new Ornament(kit, "iron") { Position = Rod.Around(Bar).Position, Size = Rod.Around(Bar).Size });
        AddChild(new Words(kit, skill, TextSize.Title, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, Position = new(196, 20), Size = new(228, 54) });
        bool isBetter = stop.Level >= Amount.Of(stop.Against);
        string level = Numbers.Rounded(stop.Level), against = kit.Book.Say(Line.Of("playback/against")), other = $"{stop.Against}";
        float at = 204;
        Write(level, TextSize.Title, isBetter ? Good : Colours.ShortOnDark);
        Write(against, TextSize.Strong, new("#e0c3a4"));
        Write(other, TextSize.Title, Colours.OnDark);
        AddChild(new Words(kit, Line.Of("playback/at-stake"), TextSize.Strong, Weight.Bold) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(1160, 26), Size = new(126, 42) });
        AddChild(stake);
        stake.Scale = new(CardShare, CardShare);
        stake.Position = new Vector2(1300, (High - stake.Size.Y * CardShare) / 2) - stake.PivotOffset * (1 - CardShare);
        ColorRect rod = new() { Position = Bar.Position, Size = Bar.Size, Material = _look, MouseFilter = MouseFilterEnum.Ignore };
        _look.SetShaderParameter("size", Bar.Size);
        _look.SetShaderParameter("line", _line);
        AddChild(rod);
        AddChild(new Over(this));

        void Write(string text, TextSize size, Color ink)
        {
            float wide = Words.WidthOf(text, size, Weight.Heavy);
            AddChild(new Words(text, size, Weight.Heavy) { Ink = ink, Position = new(at, 74), Size = new(wide, 58) });
            at += wide + 14;
        }
    }

    /// <summary>How far the roll has come: a share of the whole bar.</summary>
    public float Roll
    {
        set
        {
            field = value;
            _look.SetShaderParameter("roll", value);
        }
        get;
    }

    /// <summary>Where the spark is, on the stage.</summary>
    public Vector2 Tip => Position + new Vector2(Bar.Position.X + Math.Max(BarHigh / 2, Bar.Size.X * Roll), Bar.GetCenter().Y);

    public void Ends(bool isPassed) => _isPassed = isPassed;

    /// <summary>0: it has just been decided, 1: it has sunk in. The fire blazes up, or dies.</summary>
    public float Settles { set => _look.SetShaderParameter(_isPassed == true ? "flare" : "heat", _isPassed == true ? 1 - value * .6f : 1 - value); }

    public override void _Process(double delta)
    {
        _age += (float)delta;
        GetChild<Over>(-1).QueueRedraw();
    }

    /// <summary>What lies over the bar: the line, the spark, the cracks, and the words.</summary>
    private sealed partial class Over(CheckBand of) : Control
    {
        public override void _Draw()
        {
            bool isCold = of._isPassed == false;
            float line = Bar.Position.X + Bar.Size.X * of._line, tip = of.Tip.X - of.Position.X;
            if (isCold) Cracks(new(tip, Bar.GetCenter().Y), of._age);
            DrawLine(new(line, Bar.Position.Y - 15), new(line, Bar.End.Y + 15), Colours.Ink, 10);
            DrawLine(new(line, Bar.Position.Y - 14), new(line, Bar.End.Y + 14), Glow, 6);
            DrawLine(new(line, Bar.Position.Y - 14), new(line, Bar.End.Y + 14), Spark, 2);
            if (of.Roll > 0 && !isCold) Sparks(new(tip, Bar.GetCenter().Y), of._age);

            Font font = Type.Of(Weight.Heavy, isSlanted: isCold);
            string says = isCold ? of._failed : of._isPassed == true ? of._kit.Book.Say(Line.Of("playback/passed")) : of._chance;
            int size = of._isPassed is null ? (int)TextSize.Title : (int)TextSize.Key;
            DrawSetTransform(new(Bar.Position.X, Bar.Position.Y - 20), isCold ? -.045f : 0);
            DrawStringOutline(font, new(0, isCold ? 8 : 0), says, HorizontalAlignment.Center, Bar.Size.X, size, 12, Colours.Ink);
            DrawString(font, new(0, isCold ? 8 : 0), says, HorizontalAlignment.Center, Bar.Size.X, size, of._isPassed switch { true => Good, false => Bad, _ => Colours.OnDark });
        }

        /// <summary>The iron breaks where the heat died.</summary>
        private void Cracks(Vector2 from, float age)
        {
            DrawCircle(from, 10, Bad, antialiased: true);
            for (int crack = 0; crack < 9; crack++)
            {
                float angle = crack * .7f + .2f, far = 46 + crack * 29 % 58;
                Vector2 bend = from + new Vector2(MathF.Cos(angle) * far * .6f, MathF.Sin(angle) * 9), end = bend + new Vector2(MathF.Cos(angle + .5f) * far * .7f, MathF.Sin(angle + .5f) * 9);
                DrawPolyline([from, bend, end], Colours.Ink, 3.5f, antialiased: true);
            }
            for (int puff = 0; puff < 4; puff++) DrawCircle(from + new Vector2(MathF.Sin(age * 2 + puff) * 7, -20 - puff * 17 - age * 6 % 14), 7 + puff * 3, new(.75f, .73f, .78f, .2f - puff * .04f), antialiased: true);
        }

        private void Sparks(Vector2 tip, float age)
        {
            DrawCircle(tip, 27, Heat with { A = .35f }, antialiased: true);
            DrawCircle(tip, 13, Spark, antialiased: true);
            for (int spark = 0; spark < 12; spark++)
            {
                float life = (age * 2.4f + spark * .083f) % 1, angle = -MathF.PI / 2 + ((spark * 47 % 100) / 50f - 1) * 1.1f, far = life * (46 + spark * 11 % 30);
                Vector2 at = tip + Vector2.FromAngle(angle) * far + new Vector2(0, life * life * 34);
                DrawLine(at, at - Vector2.FromAngle(angle) * 9 * (1 - life), Glow with { A = 1 - life }, 3, antialiased: true);
            }
        }
    }
}
