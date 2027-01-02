using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Pieces;
using Misfits.Views;

namespace Misfits.Game.Paper.Calendar;

/// <summary>A season of the calendar: its name on a board by the great tree, its four weeks, and on ribbons what goes on through them.</summary>
internal sealed partial class SeasonBand : Control
{
    // On the drawn band a great tree stands first; the four weeks are what is right of it (E-0785).
    private const float WeeksFrom = .16f, BoardWide = 236, BoardHigh = 92, RibbonHigh = 46, Frame = 3;

    /// <param name="now">The week of the year that runs, from 1. None: this year doesn't.</param>
    public SeasonBand(KitTools kit, SeasonBandView season, PaperOfWeekView[] weeks, int? now, GoingOnView? goesOn, Action<int> opens, Vector2 size)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        AddChild(new PictureBox(kit, $"paper/screens/{season.Season}-weeks", fills: true) { Size = size });
        float from = MathF.Round(size.X * WeeksFrom), each = (size.X - from) / weeks.Length;
        AddChild(new Signboard(kit.Book.Say(season.Name), new(BoardWide, BoardHigh)) { Position = new((from - BoardWide) / 2, (size.Y - BoardHigh) / 2) });
        // What lies on a ribbon keeps clear of the weeks above it.
        int? last = now + goesOn?.Weeks - 1;
        PaperOfWeekView[] during = goesOn is null ? [] : [.. weeks.Where(week => week.OfYear >= now && week.OfYear <= last)];
        bool hasRibbon = season.Does.Count > 0 || during.Length > 0;
        foreach ((int i, PaperOfWeekView week) in weeks.Index())
        {
            AddChild(new ColorRect { Color = Colours.Card with { A = .55f }, Position = new(MathF.Round(from + i * each), 0), Size = new(2, size.Y), MouseFilter = MouseFilterEnum.Ignore });
            AddChild(new WeekCell(kit, week, week.OfYear == now, opens, new(each, size.Y - (hasRibbon ? RibbonHigh : 0))) { Position = new(MathF.Round(from + i * each), 0) });
        }
        if (during.Length > 0) AddChild(new Ribbon("ribbon-blue", kit.Book.Say(goesOn!.Deed.Says), new(each * during.Length, RibbonHigh)) { Position = new(from + each * Array.IndexOf(weeks, during[0]), size.Y - RibbonHigh) });
        else if (season.Does.Count > 0) AddChild(new Ribbon("ribbon-cream", string.Join("   ·   ", season.Does.Select(kit.Book.Say)), new(size.X - from, RibbonHigh)) { Position = new(from, size.Y - RibbonHigh) });
        AddChild(new Edging { Size = size });
    }

    private sealed partial class Edging : Control
    {
        public Edging() => MouseFilter = MouseFilterEnum.Ignore;

        public override void _Draw() => DrawRect(new(Vector2.Zero, Size), Colours.Ink, false, Frame);
    }
}

/// <summary>A name on a wooden board.</summary>
internal sealed partial class Signboard : Control
{
    private const float Edge = 22;

    public Signboard(string name, Vector2 size)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        AddChild(new PrintedBox("sign", size.Y) { CustomMinimumSize = Vector2.Zero, Size = size });
        AddChild(new Words(name, TextSize.Title, Weight.Heavy) { IsSign = true, Align = HorizontalAlignment.Center, GivesWay = true, Position = new(Edge, 0), Size = new(size.X - 2 * Edge, size.Y) });
    }
}

/// <summary>Words on a long ribbon.</summary>
internal sealed partial class Ribbon : Control
{
    private const float Ends = 70, Cut = 90;

    public Ribbon(string piece, string says, Vector2 size)
    {
        (Size, MouseFilter) = (size, MouseFilterEnum.Ignore);
        // Its ends keep their shape, however long it is.
        Texture2D drawn = Printed.Of(piece);
        float scale = size.Y / drawn.GetHeight();
        Control lies = new() { Scale = new(scale, scale), MouseFilter = MouseFilterEnum.Ignore };
        lies.AddChild(new NinePatchRect { Texture = drawn, PatchMarginLeft = (int)Cut, PatchMarginRight = (int)Cut, Size = size / scale, MouseFilter = MouseFilterEnum.Ignore, TextureFilter = TextureFilterEnum.LinearWithMipmaps });
        AddChild(lies);
        AddChild(new Words(says, TextSize.Strong, Weight.Heavy) { Align = HorizontalAlignment.Center, GivesWay = true, Position = new(Ends, 0), Size = new(size.X - 2 * Ends, size.Y) });
    }
}
