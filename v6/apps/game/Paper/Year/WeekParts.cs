using Godot;
using Misfits.Calendar;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;

namespace Misfits.Game.Paper.Year;

/// <summary>A week's name between the two halves of a woodcut of its season (point 3474); before the first of a season, the season's.</summary>
internal sealed partial class WeekHead : Control
{
    private const float Above = 30, SeasonHigh = 224, High = 135, Below = 40, HalfWide = 597, Gap = 30;
    private readonly bool _isFirst;

    /// <param name="ofYear">From 1.</param>
    /// <param name="isFirst">Of its season.</param>
    public WeekHead(KitTools kit, Key<Season> season, Line name, int ofYear, bool isFirst, float wide)
    {
        (_isFirst, MouseFilter) = (isFirst, MouseFilterEnum.Ignore);
        float top = Above;
        if (isFirst)
        {
            AddChild(new Words(kit.Book.Say(name).ToUpperInvariant(), TextSize.Headline, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(0, top), Size = new(wide, SeasonHigh - 30) });
            top += SeasonHigh;
        }
        string week = kit.Book.Say(Line.Of("paper/week-of-year", ("week", Amount.Of(ofYear))));
        float letters = Words.WidthOf(week, TextSize.Key, Weight.Heavy) + 2, left = (wide - letters) / 2;
        AddChild(new Words(week, TextSize.Key, Weight.Heavy) { Align = HorizontalAlignment.Center, Position = new(left, top), Size = new(letters, High) });
        AddChild(new PictureBox(kit, $"paper/screens/year/{season}-left") { Position = new(left - Gap - HalfWide, top), Size = new(HalfWide, High) });
        AddChild(new PictureBox(kit, $"paper/screens/year/{season}-right") { Position = new(left + letters + Gap, top), Size = new(HalfWide, High) });
        Size = new(wide, top + High + Below);
    }

    public override void _Draw()
    {
        if (_isFirst) PrintedRule.Double(this, 0, Size.X, 4);
    }
}

/// <summary>Things side by side in the middle of the page, as high as the highest of them.</summary>
internal sealed partial class SideBySide : Control
{
    /// <param name="below">So much room it keeps under them.</param>
    public SideBySide(IReadOnlyList<Control> all, float wide, float gap, float below)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        float left = (wide - all.Sum(one => one.Size.X) - gap * (all.Count - 1)) / 2, high = 0;
        foreach (Control one in all)
        {
            one.Position = new(MathF.Round(left), 0);
            AddChild(one);
            left += one.Size.X + gap;
            high = Math.Max(high, one.Size.Y);
        }
        Size = new(wide, high + below);
    }
}
