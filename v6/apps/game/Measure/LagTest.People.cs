using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Gallery;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People.Captives;
using Misfits.Game.People.Teaching;
using Misfits.Views;

namespace Misfits.Game.Measure;

/// <summary>The steps on the pages about people, in the largest company. Nothing about it is known yet when a page opens: that is what it costs the first time.</summary>
internal sealed partial class LagTest
{
    /// <summary>The best lesson of everybody is asked for at once, and whoever is picked is asked about anew.</summary>
    private Step Teaching()
    {
        Reading? game = null;
        return new("the teaching screen opens, and three are picked one after the other", async () =>
        {
            open.CloseAll();
            game = SomeCompany.Of("full");
            await Settled();
        }, async () =>
        {
            TeachingPage page = new(kit, Playing(() => game!), TeachingPage.AtFirst, _ => { }, asked: null, _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full, null);
            await Wait(20);
            foreach (PersonView who in game!.TeachingView().People.Take(3))
            {
                page.Ask(new(who.Unit, null));
                await Wait(10);
            }
        });
    }

    private Step Captives()
    {
        Reading? game = null;
        return new("the list of captives opens and scrolls, and another is picked", async () =>
        {
            open.CloseAll();
            game = SomeCompany.Of("full");
            await Settled();
        }, async () =>
        {
            CaptivesPage page = new(kit, Playing(() => game!), CaptivesPage.AtFirst with { IsCards = false }, _ => { }, _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full, null);
            await Wait(20);
            for (int frame = 0; frame < 40; frame++)
            {
                page.List.ScrollTo(frame * 45);
                await Wait(1);
            }
            page.Pick(game!.CaptivesView().Captives[^1].Who);
            await Wait(10);
        });
    }

    private static Playing Playing(Func<Reading> game) => new(game, _ => false, (_, _, _) => { }, _ => { }, _ => { });
}
