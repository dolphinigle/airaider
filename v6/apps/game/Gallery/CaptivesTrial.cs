using Misfits.Core;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People.Captives;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The captive list, whose buttons do what they say: <c>--kit=captives</c> in cards, <c>captives:rows</c> in rows, <c>captives:sold</c> in rows with the first three marked for
/// sale, and after another colon the company (tools/saves), else "full".
/// </summary>
internal static class CaptivesTrial
{
    private const int Sold = 3;

    public static void Open(KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        string how = parts.ElementAtOrDefault(1) ?? "";
        (Rules rules, Reading game) = SomeCompany.ToPlay(parts.ElementAtOrDefault(2) ?? "full");
        kit.Book.Game = game;
        CaptivesPage? page = null;
        page = new(kit, new(() => game, Does, (_, _, _) => { }, _ => { }, _ => { }), CaptivesPage.AtFirst with { IsCards = how.Length == 0 }, _ => { }, _ => { }, () => { });
        if (how == "sold") foreach (ObeyingView captive in game.CaptivesView().Captives.Take(Sold)) Does(captive.Sale.Does);
        page.SetAnchorsPreset(Godot.Control.LayoutPreset.FullRect);
        open.Open(page, Layer.Page);
        Show();

        bool Does(Command command)
        {
            Result done = rules.Apply(game, command);
            if (done.Refused is not null) return false;
            kit.Book.Game = game = rules.Read(done.State);
            if (page!.IsInsideTree()) Show();
            return true;
        }

        void Show() => page.Show(game.FortPageView(coming: null), coming: null);
    }
}
