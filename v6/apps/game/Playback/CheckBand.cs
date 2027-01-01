using Godot;
using Misfits.Core;
using Misfits.Game.Battle;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>
/// A check over the heads of all: who tries it with which skill, and the roll that runs along a bar. Past the gold line it is passed, so the line stands the
/// nearer the better the chance is (D-1103 point 2117).
/// </summary>
internal sealed partial class CheckBand : Control
{
    private const float High = 168, Top = 150, Left = 470, Face = 132, BarHigh = 24;
    private static readonly Color Iron = new("#4a4550"), Heat = new("#ff9a2e"), Spark = new("#fff3c4");
    private readonly Rect2 _bar;
    private readonly Words _says;
    private readonly KitTools _kit;
    private readonly float _line;

    public CheckBand(KitTools kit, GoerView who, CheckStop stop, Line skill)
    {
        (_kit, _line, MouseFilter) = (kit, 1 - (float)stop.Chance.Parts / Share.Whole, MouseFilterEnum.Ignore);
        (Position, Size) = (new(Left, Top), new(BattleStage.Wide - 2 * Left, High));
        _bar = new(Face + 60, 106, Size.X - Face - 60 - 190, BarHigh);
        PictureBox face = new(kit, $"people/{who.Look}/face-1", fills: true) { Position = new(18, (High - Face) / 2), Size = new(Face, Face) };
        AddChild(face);
        AddChild(new Icon(kit, Signs.Of(stop.Skill), null, IconSize.Large) { CustomMinimumSize = Vector2.Zero, Position = new(_bar.Position.X, 20), Size = new(52, 52) });
        AddChild(new Words(kit, skill, TextSize.Heading, Weight.Heavy) { Ink = Colours.OnDark, GivesWay = true, Position = new(_bar.Position.X + 64, 20), Size = new(_bar.Size.X - 64, 52) });
        AddChild(_says = new(ChanceOf(stop.Chance), TextSize.Title, Weight.Heavy) { Ink = Colours.OnDark, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(_bar.End.X + 12, 78), Size = new(Size.X - _bar.End.X - 24, 60) });
    }

    /// <summary>How far the roll has come: a share of the whole bar.</summary>
    public float Roll { set { field = value; QueueRedraw(); } get; }

    public void Ends(bool isPassed)
    {
        _says.Text = _kit.Book.Say(Line.Of(isPassed ? "playback/passed" : "playback/failed"));
        _says.Ink = isPassed ? Colours.GoodOnDark : Colours.BadOnDark;
    }

    public override void _Draw()
    {
        DrawStyleBox(Plate, new(Vector2.Zero, Size));
        DrawRect(_bar.Grow(3), Colours.Gilt);
        DrawRect(_bar, Iron);
        Rect2 run = new(_bar.Position, new(_bar.Size.X * Roll, _bar.Size.Y));
        DrawRect(run, Heat);
        DrawRect(new(run.Position, new(run.Size.X, 7)), new Color(1, 1, 1, .35f));
        float line = _bar.Position.X + _bar.Size.X * _line;
        DrawLine(new(line, _bar.Position.Y - 12), new(line, _bar.End.Y + 12), Colours.Ink, 8);
        DrawLine(new(line, _bar.Position.Y - 11), new(line, _bar.End.Y + 11), Colours.Lit, 5);
        if (Roll <= 0) return;
        Vector2 tip = new(run.End.X, _bar.GetCenter().Y);
        DrawCircle(tip, 20, Heat with { A = .45f }, antialiased: true);
        DrawCircle(tip, 11, Spark, antialiased: true);
    }

    private static StyleBoxFlat Plate { get; } = MakePlate();

    private static StyleBoxFlat MakePlate()
    {
        StyleBoxFlat plate = new() { BgColor = Colours.Shade, BorderColor = Colours.Gilt, AntiAliasing = true };
        plate.SetBorderWidthAll(2);
        plate.SetCornerRadiusAll(14);
        return plate;
    }

    private static string ChanceOf(Share chance) => $"{Rounding.Divide(chance.Parts * 100L, Share.Whole)}%";
}
