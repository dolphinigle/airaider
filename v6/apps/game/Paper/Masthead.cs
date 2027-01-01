using Godot;
using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Paper;

/// <summary>The newspaper's title on a painting of the season, and under it the sixteen weeks of its year.</summary>
internal sealed partial class Masthead : Control
{
    public const float High = TitleHigh + TilesHigh;
    private const float TitleHigh = 156, TilesHigh = 84, Line = 3, EditionWide = 210;
    // Behind the letters, so that no tree runs through them.
    private static readonly GradientTexture2D Glow = new() { Width = 256, Height = 64, Fill = GradientTexture2D.FillEnum.Radial, FillFrom = new(.5f, .5f), FillTo = new(1, .5f), Gradient = new() { Colors = [Colours.Card with { A = .94f }, Colours.Card with { A = .8f }, Colours.Card with { A = 0 }], Offsets = [0, .55f, 1] } };

    public Masthead(KitTools kit, NewspaperView paper, string company, float wide)
    {
        (Size, MouseFilter) = (new(wide, High), MouseFilterEnum.Ignore);
        string title = kit.Book.Say(Core.Line.Of("paper/title", ("company", new Word(company))));
        float letters = Math.Min(Words.WidthOf(title, TextSize.Masthead, Weight.Heavy), wide - 2 * EditionWide - 120);
        AddChild(new PictureBox(kit, $"paper/screens/{paper.Season}-title", fills: true) { Size = new(wide, TitleHigh) });
        AddChild(Glowing(new((wide - letters) / 2 - 90, -10, letters + 180, TitleHigh + 20)));
        AddChild(new Words(title, TextSize.Masthead, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new((wide - letters) / 2, 0), Size = new(letters, TitleHigh - 6) });
        Rect2 edition = new(wide - EditionWide - 24, 26, EditionWide, TitleHigh - 52);
        AddChild(Glowing(edition.Grow(26)));
        AddChild(new Words(kit, Core.Line.Of("paper/edition"), TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = edition.Position, Size = new(edition.Size.X, 40) });
        AddChild(new Words(kit, Core.Line.Of("paper/week", ("week", Amount.Of(paper.Week))), TextSize.Title, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = edition.Position + new Vector2(0, 40), Size = new(edition.Size.X, 58) });
        float each = wide / paper.Weeks.Count;
        for (int i = 0; i < paper.Weeks.Count; i++) AddChild(new WeekTile(kit, paper.Weeks[i], i + 1) { Position = new(MathF.Round(each * i), TitleHigh), Size = new(MathF.Ceiling(each), TilesHigh) });
    }

    public override void _Draw() => DrawRect(new(0, High, Size.X, Line), Colours.Ink);

    private static TextureRect Glowing(Rect2 at) => new() { Texture = Glow, ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, Position = at.Position, Size = at.Size, MouseFilter = MouseFilterEnum.Ignore };
}

/// <summary>A week of the year: a piece of its season's land, and the sign of what it will bring. This one is framed in gold.</summary>
internal sealed partial class WeekTile : Control
{
    // On the drawn band a great tree stands first; the four weeks are what is right of it (E-0785).
    private const float WeeksFrom = .16f, Sign = 50;
    private const int WeeksInASeason = 4;
    private readonly PictureBox _land;
    private readonly TileFrame _frame;
    private readonly Control? _sign;

    /// <param name="ofYear">From 1.</param>
    public WeekTile(KitTools kit, WeekTileView week, int ofYear)
    {
        float each = (1 - WeeksFrom) / WeeksInASeason;
        AddChild(_land = new(kit, $"paper/screens/{week.Season}-weeks", fills: true) { Part = new(WeeksFrom + each * (week.OfSeason - 1), 0, each, 1) });
        if (week.IsThis) AddChild(_sign = new NamePlate(kit.Book.Say(Line.Of("paper/week-tile", ("week", Amount.Of(ofYear))))));
        else if (week.Brings is { } brings) AddChild(_sign = new SignDisc(kit, PaperSigns.Of(brings.What), brings.Says, Sign));
        AddChild(_frame = new(week.IsThis));
        Resized += Place;
        MouseFilter = MouseFilterEnum.Ignore;
        if (week.IsThis) ZIndex = 1;
    }

    /// <summary>Whoever is given a size before they are on the screen isn't told of it.</summary>
    public override void _Ready() => Place();

    private void Place()
    {
        (_land.Size, _frame.Size) = (Size, Size);
        if (_sign is not null) _sign.Position = ((Size - _sign.Size) / 2).Round();
    }

    private sealed partial class TileFrame : Control
    {
        private readonly bool _isThis;
        public TileFrame(bool isThis) => (_isThis, MouseFilter) = (isThis, MouseFilterEnum.Ignore);

        public override void _Draw()
        {
            DrawRect(new(Vector2.Zero, Size), Colours.Ink, false, 2);
            if (!_isThis) return;
            DrawRect(new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Ink, false, 10);
            DrawRect(new Rect2(Vector2.Zero, Size).Grow(-2), Colours.Picked, false, 6);
        }
    }
}

/// <summary>A woodcut on a round of paper, that says under the pointer what it stands for.</summary>
internal sealed partial class SignDisc : Control
{
    private const float Inside = .66f;

    public SignDisc(KitTools kit, string icon, Line says, float size)
    {
        (Size, MouseFilter) = (new(size, size), MouseFilterEnum.Ignore);
        AddChild(new PrintedBox("disc", size) { Size = Size });
        AddChild(new Icon(kit, icon, says) { CustomMinimumSize = Vector2.Zero, Position = Size * (1 - Inside) / 2, Size = Size * Inside });
    }
}
