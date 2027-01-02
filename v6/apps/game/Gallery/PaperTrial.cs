using System.Globalization;
using Misfits.Calendar;
using Misfits.Content;
using Misfits.Core;
using Misfits.Events;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Calendar;
using Misfits.Game.Paper.Old;
using Misfits.Game.Paper.Year;
using Misfits.Game.Report;
using Misfits.Game.Screens;
using Misfits.Records;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The newspaper of the company "papers" (tools/saves): <c>--kit=paper</c> of its newest week, <c>paper:30</c> of that week, <c>paper:opening-30</c> .30 seconds after it began to open, <c>paper:stars-4</c> of the
/// last week with an event of so many stars, <c>paper:none</c> of one without any, <c>paper:news</c> of one with small news, <c>paper:year</c> and <c>paper:year-must</c> of a year's first, <c>paper:two</c> of one with two, and <c>paper:…:news</c> with the first
/// of its small news open. <c>paper:chronicle:40</c>: last year's own page, scrolled down by 40 in a hundred.
/// <c>paper:cellar</c>: the old papers of the running year, <c>paper:cellar:1</c> of that one; <c>paper:calendar</c> the same way, and <c>paper:calendar::second-year</c> of another company.
/// <c>--kit=report</c>: what the last week of "papers" brought, and <c>report:quest</c>: of another of those companies, when its week is over.
/// </summary>
internal static class PaperTrial
{
    private const string Stars = "stars-", Opening = "opening-", Chronicle = "chronicle", Cellar = "cellar", Year = "calendar";

    public static void Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        Reading game = SomeCompany.Of(parts.ElementAtOrDefault(3) ?? "papers");
        kit.Book.Game = game;
        string which = parts.ElementAtOrDefault(1) ?? "";
        PaperTools tools = ToolsOf(() => game);
        if (which == Chronicle)
        {
            ChroniclePage year = new(kit, open, tools, open.CloseTop, game.Year(game.Week()) - 1) { StartsAt = int.Parse(parts.ElementAtOrDefault(2) ?? "0", CultureInfo.InvariantCulture) / 100f };
            open.Open(year, Layer.Page);
            year.Show(game.FortPageView(null), null);
            return;
        }
        if (which is Cellar or Year)
        {
            int? year = int.TryParse(parts.ElementAtOrDefault(2), NumberStyles.None, CultureInfo.InvariantCulture, out int asked) ? asked : null;
            if (which == Cellar) Show(new OldPapersPage(kit, tools, _ => { }, open.CloseTop) { StartsAt = year });
            else Show(new CalendarPage(kit, tools, _ => { }, open.CloseTop) { StartsAt = year });
            return;
        }
        bool isOpening = which.StartsWith(Opening, StringComparison.Ordinal);
        NewspaperPage page = new(kit, open, tools, open.CloseTop, which.Length == 0 || isOpening ? null : WeekOf(game, which)) { OpensNews = parts.Length > 2, StandsAt = isOpening ? int.Parse(which[Opening.Length..], CultureInfo.InvariantCulture) / 100.0 : null };
        Show(page);

        void Show<TPage>(TPage page) where TPage : Godot.Control, IOpenPage
        {
            open.Open(page, Layer.Page);
            page.Show(game.FortPageView(null), null);
        }
    }

    /// <summary>What lies over a page isn't opened from it.</summary>
    public static PaperTools ToolsOf(Func<Reading?> game) => new(game, new(ContentHere.Folder, "en", Teller.Of(ContentHere.Folder, "en")), new(ContentHere.Folder, "en"), (_, _) => { }, _ => { }, _ => { },
        new(ContentHere.Folder, "en", Teller.Of(ContentHere.Folder, "en")), _ => { });

    /// <param name="view">"report", or "report:" and a company of tools/saves whose week is ended first.</param>
    public static void OpenReport(KitTools kit, OpenThings open, string view)
    {
        Reading game = view.Split(':') is [_, var name] ? SomeCompany.Week(name).After : SomeCompany.Of("papers");
        kit.Book.Game = game;
        ReportPage page = new(kit, new(() => game, new(ContentHere.Folder, "en"), (_, _) => { }), Line.Of("report/next-week"), open.CloseTop);
        open.Open(page, Layer.Page);
        page.Show(game.FortPageView(null), null);
    }

    private static int WeekOf(Reading game, string which) => int.TryParse(which, NumberStyles.None, CultureInfo.InvariantCulture, out int week) ? week
        : Enumerable.Range(1, game.Week()).Reverse().First(one => game.StoriesOf(one) is var all && which switch
        {
            // On somebody's retirement the front is theirs (6.11).
            "none" => all.Count == 0 && game.PaperOf(one) is { Middle.Count: > 0 },
            "news" => game.PaperOf(one) is { News.Count: > 2 },
            "two" => all.Count == 2,
            "year" => game.NewspaperView(one) is { Edition: not null, Front.Count: 0 },
            "year-must" => game.NewspaperView(one) is { Edition: not null, Front.Count: 1 },
            _ => all.Count == 1 && game.Def(all[0].Event).Star.Whole == int.Parse(which[Stars.Length..], CultureInfo.InvariantCulture),
        });
}
