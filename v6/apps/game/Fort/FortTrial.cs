using Godot;
using Misfits.Game.Fort.Page;
using Misfits.Game.Kit;
using Misfits.Media;

namespace Misfits.Game.Fort;

/// <summary>The hand-made fort for the gallery: "fort", and "fort-near", "fort-below", "fort-all", "fort-winter"; with "-bare" the fort alone.</summary>
internal static class FortTrial
{
    public static Control Of(KitTools kit, IMediaSource media, string view, Action<Goes> goes)
    {
        FortPageView shown = HandMadeFort.Page(view.Contains("winter") ? Season.Winter : Season.Autumn);
        Control page;
        FortStage stage;
        if (view.EndsWith("-bare", StringComparison.Ordinal))
        {
            page = stage = new(kit, media);
            page.Ready += () => _ = stage.Show(shown.Fort);
        }
        else
        {
            FortPage whole = new(kit, media, goes);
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
