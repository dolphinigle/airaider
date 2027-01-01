using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Paper.Year;

/// <summary>
/// What is no story of its own: a word on a carved ribbon with a small emblem over it, and under it those it happened to, each with one fact
/// (points 3486 to 3492). Never a sentence, never a name.
/// </summary>
internal sealed partial class PersonalNews : Control
{
    private const float Emblem = 69, Ribbon = 54, RibbonEnd = 45, EndOfDrawing = .146f, Side = 12, Near = 5, FigureHigh = 129, LeastWide = 104, MostWide = 142, FactHigh = 48, Sign = 40, Person = 190, Goods = 118, More = 92;
    private readonly Rect2 _frame;

    public PersonalNews(KitTools kit, NewsBoxView box)
    {
        MouseFilter = MouseFilterEnum.Ignore;
        (string emblem, string title) = LookOf(box.Kind);
        string word = kit.Book.Say(Line.Of(title)).ToUpperInvariant();
        float ribbon = Words.WidthOf(word, TextSize.Strong, Weight.Heavy) + 2 * RibbonEnd, line = Emblem + Ribbon / 2, top = line + Ribbon / 2 + 14, left = Side;
        List<Control> people = [];
        foreach ((CastView? who, InNewsBox had) in box.Who.AsEnumerable())
        {
            Control one = who is null ? Thing(kit) : Whoever(kit, who);
            float wide = Math.Clamp(one.Size.X, LeastWide, MostWide);
            one.Position = new(left + (wide - one.Size.X) / 2, top + FigureHigh - one.Size.Y);
            Control fact = Fact(kit, had);
            fact.Position = new(left + (wide - fact.Size.X) / 2, top + FigureHigh + 6);
            people.AddRange(one, fact);
            left += wide + Near;
        }
        if (box.More > 0)
        {
            people.Add(new Words($"+{box.More}", TextSize.Title, Weight.Heavy) { Align = HorizontalAlignment.Center, Position = new(left, top), Size = new(More, FigureHigh) });
            left += More + Near;
        }
        // A short list stands in the middle under its ribbon.
        float whole = Math.Max(left - Near + Side, ribbon + 2 * Side), shift = (whole - (left - Near + Side)) / 2;
        foreach (Control one in people)
        {
            one.Position += new Vector2(shift, 0);
            AddChild(one);
        }
        Size = new(whole, top + FigureHigh + FactHigh + 14);
        _frame = new(3, line, whole - 6, Size.Y - line - 3);
        AddChild(new StretchedRibbon(new(ribbon, Ribbon)) { Position = new((whole - ribbon) / 2, Emblem) });
        AddChild(new Words(word, TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new((whole - ribbon) / 2 + RibbonEnd - 4, Emblem - 4), Size = new(ribbon - 2 * RibbonEnd + 8, Ribbon - 8) });
        AddChild(new PictureBox(kit, "paper/screens/year/" + emblem) { Position = new((whole - 2 * Emblem) / 2, 0), Size = new(2 * Emblem, Emblem) });
    }

    public override void _Draw()
    {
        DrawRect(_frame, Colours.Ink, false, 3);
        DrawRect(_frame.Grow(-6), Colours.Ink, false, 1.5f);
    }

    /// <summary>The drawing on its ribbon, and the words.</summary>
    private static (string Emblem, string Title) LookOf(BoxKind kind) => kind switch
    {
        BoxKind.Injured => ("box-injured", "paper/box/injured"),
        BoxKind.Healed => ("box-healed", "paper/box/healed"),
        BoxKind.LevelUp => ("box-level-up", "paper/box/level-up"),
        BoxKind.StarUp => ("box-star-up", "paper/box/star-up"),
        BoxKind.Learned => ("box-learned", "paper/box/learned"),
        BoxKind.LentOut => ("box-lent-out", "paper/box/lent-out"),
        BoxKind.MadeThrall => ("box-made-thrall", "paper/box/made-thrall"),
        BoxKind.GoodsSold => ("box-goods-sold", "paper/box/goods-sold"),
        _ => throw new ArgumentOutOfRangeException(nameof(kind)),
    };

    private static Control Thing(KitTools kit) => new PictureBox(kit, "paper/screens/year/goods") { Size = new(MostWide, Goods) };

    private static Control Whoever(KitTools kit, CastView who)
    {
        FigureView drawn = CastRow.DrawnAs(who);
        Pose pose = new Figures(kit.Tables).Of(drawn);
        Vector2 one = pose.SizeAt(1);
        // Whoever is taller than a grown man stands over the others; wings and spears must not reach their neighbours.
        float centimetre = Math.Min(FigureHigh / Person, MostWide / one.X);
        Control place = new() { Size = one * centimetre, MouseFilter = MouseFilterEnum.Ignore };
        Figure figure = new(kit);
        figure.Show(drawn, who.Unit.Number, centimetre, place.Size * pose.Feet);
        place.AddChild(figure);
        return place;
    }

    /// <summary>A woodcut, stars or a number, or a woodcut with one of them.</summary>
    private static Control Fact(KitTools kit, InNewsBox had)
    {
        string? sign = had.Skill is { } skill ? Signs.Of(skill) : had.Gold is not null ? "company-numbers/gold" : null;
        string says = had.Level is { } level ? $"{level}" : had.Gold is { } gold ? Numbers.Rounded(gold) : had.Star is { } star ? star.ToString() : "";
        float words = says.Length == 0 ? 0 : Words.WidthOf(says, TextSize.Heading, Weight.Heavy) + 2, icon = sign is null ? 0 : Sign, near = sign is null || says.Length == 0 ? 0 : Near;
        Control fact = new() { Size = new(icon + near + words, FactHigh), MouseFilter = MouseFilterEnum.Ignore };
        if (sign is not null) fact.AddChild(new Icon(kit, sign, had.Skill is { } of ? Line.Of($"units/skills/{of}/name") : null) { CustomMinimumSize = Vector2.Zero, Position = new(0, (FactHigh - Sign) / 2), Size = new(Sign, Sign) });
        if (says.Length > 0) fact.AddChild(new Words(says, TextSize.Heading, Weight.Heavy) { Position = new(icon + near, 0), Size = new(words, FactHigh) });
        return fact;
    }

    /// <summary>One drawing for every word: its ends stay as they are, its middle is as long as it must be.</summary>
    private sealed partial class StretchedRibbon : Control
    {
        public StretchedRibbon(Vector2 size) => (Size, MouseFilter, TextureFilter) = (size, MouseFilterEnum.Ignore, TextureFilterEnum.LinearWithMipmaps);

        public override void _Draw()
        {
            Texture2D ribbon = Printed.Of("box-ribbon");
            Vector2 whole = ribbon.GetSize();
            float end = whole.X * EndOfDrawing;
            DrawTextureRectRegion(ribbon, new(0, 0, RibbonEnd, Size.Y), new(0, 0, end, whole.Y));
            DrawTextureRectRegion(ribbon, new(RibbonEnd, 0, Size.X - 2 * RibbonEnd, Size.Y), new(end, 0, whole.X - 2 * end, whole.Y));
            DrawTextureRectRegion(ribbon, new(Size.X - RibbonEnd, 0, RibbonEnd, Size.Y), new(whole.X - end, 0, end, whole.Y));
        }
    }
}
