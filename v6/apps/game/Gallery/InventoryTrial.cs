using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People.Items;
using Misfits.Game.People.Relics;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>The Inventory: "inventory" as it opens; "inventory-risky-star" with that item in hand and somebody who gets it.</summary>
internal static class InventoryTrial
{
    public static void Open(KitTools kit, OpenThings open, string view)
    {
        Reading game = SomeCompany.Of("full");
        kit.Book.Game = game;
        Playing playing = new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { });
        InventoryPage page = new(kit, open, playing, _ => { }, open.CloseTop);
        open.Open(page, Layer.Page);
        page.Show(game.FortPageView(null), null);
        if (view.Split('-', 2) is [_, var kind]) page.Take(kind, isPicked: true);
    }

    /// <summary>"relics", and "relics-5" with the fifth in hand.</summary>
    public static void Relics(KitTools kit, OpenThings open, string view)
    {
        Reading game = SomeCompany.Of("full");
        kit.Book.Game = game;
        Playing playing = new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { });
        RelicsPage page = new(kit, open, playing, (_, _) => { }, _ => { }, open.CloseTop);
        open.Open(page, Layer.Page);
        page.Show(game.FortPageView(null), null);
        if (view.Split('-') is [_, var at]) page.Pick(int.Parse(at, System.Globalization.CultureInfo.InvariantCulture) - 1);
    }
}
