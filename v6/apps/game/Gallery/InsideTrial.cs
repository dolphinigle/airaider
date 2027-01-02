using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;

namespace Misfits.Game.Gallery;

/// <summary>A building's page with the choice of who works in its last place: <c>--kit=chooses:kitchen</c>, and after another colon the company (tools/saves), else "full".</summary>
internal static class InsideTrial
{
    public static void Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        PlayedCompany company = new(kit, parts.ElementAtOrDefault(2) ?? "full");
        InsidePage page = new(kit, open, company.Playing, new(parts[1]), _ => { }, _ => { }, open.CloseTop);
        page.SetAnchorsPreset(Godot.Control.LayoutPreset.FullRect);
        open.Open(page, Layer.Page);
        company.Shows(page);
        page.Ask(page.View!.Seats[^1]);
    }
}
