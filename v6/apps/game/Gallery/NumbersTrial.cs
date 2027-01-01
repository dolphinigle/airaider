using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People.Spirits;
using Misfits.Game.WeekEnd;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Gallery;

/// <summary>"morale" and "terror", with "morale-good" for who gets one of its goods; "end-week", "end-week-new" for a company that has just begun.</summary>
internal static class NumbersTrial
{
    public static void OpenSpirits(KitTools kit, OpenThings open, string view)
    {
        Reading game = Company(kit, "full");
        SpiritsPage page = new(kit, Of(game), view.StartsWith("terror", StringComparison.Ordinal) ? Units.Standing.Thrall : Units.Standing.Merc, _ => { }, _ => { }, open.CloseTop);
        open.Open(page, Layer.Page);
        Forecast coming = game.Forecast();
        page.Show(game.FortPageView(coming), coming);
        if (view.EndsWith("-good", StringComparison.Ordinal)) page.AskFirst();
    }

    public static void OpenEndWeek(KitTools kit, OpenThings open, string view)
    {
        Reading game = view == "end-week-new" ? Company(kit, null) : Company(kit, view == "end-week-old" ? "old" : "full");
        EndWeekPage page = new(kit, new(Of(game), _ => { }, _ => { }), _ => new(Share.Percent(58), Share.Percent(35), []), open.CloseTop, open.CloseTop);
        open.Open(page, Layer.Page);
        Forecast coming = game.Forecast();
        page.Show(game.FortPageView(coming), coming);
    }

    private static Playing Of(Reading game) => new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { });

    private static Reading Company(KitTools kit, string? name)
    {
        Reading game = name is null ? SomeCompany.New() : SomeCompany.Of(name);
        kit.Book.Game = game;
        return game;
    }
}
