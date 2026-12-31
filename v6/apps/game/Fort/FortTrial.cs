using Godot;
using Misfits.Game.Fort.Page;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The largest company's fort for the gallery: "fort", "fort-new" on a company's first day, and "fort-near", "fort-below", "fort-all", "fort-winter"; with "-bare" the fort alone.</summary>
internal static class FortTrial
{
    public static Control Of(KitTools kit, string view, Action<Goes> goes)
    {
        FortPageView shown = (kit.Book.Game ?? (view.Contains("new") ? SomeCompany.New() : SomeCompany.Of("full"))).FortPageView(coming: null);
        if (view.Contains("winter")) shown = shown with { Fort = shown.Fort with { Season = new("winter"), HasSnow = true } };
        Control page;
        FortStage stage;
        if (view.EndsWith("-bare", StringComparison.Ordinal))
        {
            page = stage = new(kit);
            page.Ready += () => _ = stage.Show(shown.Fort);
        }
        else
        {
            FortPage whole = new(kit, goes);
            (page, stage) = (whole, whole.Stage);
            page.Ready += () => whole.Show(shown);
        }
        page.Ready += () =>
        {
            if (view.Contains("all")) stage.ShowAll();
            if (view.Contains("near")) stage.LookAt(new(4000, -1100), .55f);
            if (view.Contains("below")) stage.LookAt(new(4000, 700), .4f);
        };
        return page;
    }
}
