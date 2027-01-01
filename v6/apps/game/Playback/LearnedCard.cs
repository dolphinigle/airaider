using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>What one of them learned on the quest: a strip of paper with their face, the skill, its level, and the bar on the way to the next (picture loot/quest-end).</summary>
internal sealed partial class LearnedCard : Control
{
    public static readonly Vector2 Whole = new(580, 128);
    private const float Face = 104, Edge = 12;
    private readonly LearnedView _learned;
    private readonly Words _level;
    private readonly Ruler _bar;

    public LearnedCard(KitTools kit, GoerView who, LearnedView learned, Line skill)
    {
        (_learned, Size, CustomMinimumSize, MouseFilter) = (learned, Whole, Whole, MouseFilterEnum.Ignore);
        float left = Face + 2 * Edge, wide = Whole.X - left - Edge;
        AddChild(new PictureBox(kit, $"people/{who.Look}/face-1", fills: true) { Position = new(Edge, Edge), Size = new(Face, Face) });
        AddChild(new Words(who.Name, TextSize.Strong, Weight.Heavy) { GivesWay = true, Position = new(left, 8), Size = new(wide - 130, 34) });
        AddChild(new Words($"{Numbers.Change(learned.Xp)} {kit.Book.Say(Line.Of("playback/xp"))}", TextSize.Plain, Weight.Bold) { Ink = Colours.Good, Align = HorizontalAlignment.Right, Position = new(Whole.X - Edge - 130, 10), Size = new(130, 30) });
        AddChild(new Icon(kit, Signs.Of(learned.Skill), null) { CustomMinimumSize = Vector2.Zero, Position = new(left, 44), Size = new(38, 38) });
        AddChild(new Words(kit, skill, TextSize.Plain, Weight.Bold) { GivesWay = true, Position = new(left + 46, 46), Size = new(wide - 46 - 90, 34) });
        AddChild(_level = new(Numbers.Rounded(Amount.Of(learned.LevelWas)), TextSize.Heading, Weight.Heavy) { Align = HorizontalAlignment.Right, Position = new(Whole.X - Edge - 84, 42), Size = new(84, 38) });
        // Morale or Terror holds them back: why the bar stands still.
        if (learned.HeldBack is var (has, needs))
            AddChild(new Words(kit, new Line("playback/held-back", [new("has", has), new("needs", needs)]), TextSize.Small, Weight.Bold) { Ink = Colours.Bad, GivesWay = true, Position = new(left, 88), Size = new(wide, 28) });
        else AddChild(_bar = new(Colours.Good, 18) { Position = new(left, 92), Size = new(wide, 18), Full = learned.BarWas });
        _bar ??= new(Colours.Good);
    }

    /// <summary>0: as they left, 1: as they are now. It fills as often as they have risen.</summary>
    public float Counts
    {
        set
        {
            float from = (float)_learned.BarWas.Parts / Share.Whole, to = (float)_learned.Bar.Parts / Share.Whole + _learned.Level - _learned.LevelWas, now = Mathf.Lerp(from, to, value);
            int rises = Math.Min((int)now, _learned.Level - _learned.LevelWas);
            _bar.Full = new((long)((now - rises) * Share.Whole));
            _level.Text = Numbers.Rounded(Amount.Of(_learned.LevelWas + rises));
            if (rises > 0) _level.Ink = Colours.Good;
        }
    }

    public override void _Draw()
    {
        DrawStyleBox(Paper, new(Vector2.Zero, Whole));
        DrawRect(new Rect2(Edge, Edge, Face, Face).Grow(2), Colours.Ink, false, 2);
    }

    private static StyleBoxFlat Paper { get; } = MakePaper();

    private static StyleBoxFlat MakePaper()
    {
        StyleBoxFlat paper = new() { BgColor = Colours.Card, BorderColor = Colours.Ink, AntiAliasing = true, ShadowColor = Colours.Shadow, ShadowSize = 8 };
        paper.SetBorderWidthAll(2);
        paper.SetCornerRadiusAll(8);
        return paper;
    }
}
