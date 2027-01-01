using Misfits.Content;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Fortune.Stays;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// Everybody who waits for a word: <c>--kit=stays</c>, after a colon which of them is picked from the top, a second one with "leaves" if they are turned away, and the company (tools/saves), else "fortune",
/// whose finds are opened first.
/// </summary>
internal static class StaysTrial
{
    public static void Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        PlayedCompany company = new(kit, parts.ElementAtOrDefault(3) ?? "fortune");
        while (company.Game.FortuneView() is { Finds: [_, ..] finds, AtOnce: var atOnce }) company.Does(new OpenFinds(finds.Take(atOnce).Select(find => find.Id).ToSeq()));
        int picked = parts.ElementAtOrDefault(1) is { Length: > 0 } number ? int.Parse(number, System.Globalization.CultureInfo.InvariantCulture) : 0;
        Id<Unit> unit = company.Game.WhoStaysView().All[picked].Who.Unit;
        if (parts.ElementAtOrDefault(2) == "leaves") company.Does(new TurnAway([unit]));
        WhoStaysPage page = new(kit, company.Playing, new PeopleWords(ContentHere.Folder, "en"), speaks: null, _ => { }, () => { });
        page.SetAnchorsPreset(Godot.Control.LayoutPreset.FullRect);
        open.Open(page, Layer.Page);
        company.Shows(page);
        page.List.Pick(unit);
    }
}
