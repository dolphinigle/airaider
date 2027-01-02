using Misfits.Content;
using Misfits.Core;
using Misfits.Finds;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The hall where finds are uncovered: <c>--kit=reveal</c>, after a colon how many seconds after "Open all" it stands still ("" : nothing is opened yet, "end": all is over), then from
/// which find of Fortune on, the company (tools/saves), else "fortune", and which of the six halls, else its own.
/// </summary>
internal static class RevealTrial
{
    private const double Forever = 600;

    public static void Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        PlayedCompany company = new(kit, parts.ElementAtOrDefault(3) ?? "fortune");
        int from = parts.ElementAtOrDefault(2) is { Length: > 0 } first ? int.Parse(first, System.Globalization.CultureInfo.InvariantCulture) : 0;
        FortuneView fortune = company.Game.FortuneView();
        company.Does(new OpenFinds(fortune.Finds.Skip(from).Take(fortune.AtOnce).Select(find => find.Id).ToSeq()));
        RevealView reveal = company.Game.RevealView(company.Told)!;
        if (parts.ElementAtOrDefault(4) is { Length: > 0 } hall) reveal = reveal with { Hall = int.Parse(hall, System.Globalization.CultureInfo.InvariantCulture) };
        RevealPage page = new(kit, reveal, Greeting.Of(company.Game, new PeopleWords(ContentHere.Folder, "en"), reveal)(), after: [new(Line.Of("fortune/to-waiting-list"), "menus-and-layers/waiting-list", () => { }), new(Line.Of("fortune/to-relics"), "menus-and-layers/relics", () => { })], heard: null, () => { });
        page.SetAnchorsPreset(Godot.Control.LayoutPreset.FullRect);
        open.Open(page, Layer.Page);
        if (parts.ElementAtOrDefault(1) is not { Length: > 0 } when) return;
        page.OpensAll();
        page.Skip(when == "end" ? Forever : double.Parse(when, System.Globalization.CultureInfo.InvariantCulture));
        if (when == "end") page.Skip(Forever);
        page.ProcessMode = Godot.Node.ProcessModeEnum.Disabled;
    }
}
