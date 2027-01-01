using Misfits.Game.Fortune;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;

namespace Misfits.Game.Gallery;

/// <summary>Fortune with all that lies unopened: <c>--kit=fortune</c>, and after a colon the company (tools/saves), else "fortune".</summary>
internal static class FortuneTrial
{
    public static void Open(KitTools kit, OpenThings open, string view)
    {
        PlayedCompany company = new(kit, view.Split(':').ElementAtOrDefault(1) ?? "fortune");
        FortunePage page = new(kit, company.Playing, finds => company.Does(new Misfits.Finds.OpenFinds(finds)), () => { }, _ => { }, () => { });
        page.SetAnchorsPreset(Godot.Control.LayoutPreset.FullRect);
        open.Open(page, Layer.Page);
        company.Shows(page);
    }
}
