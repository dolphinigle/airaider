using Misfits.Core;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Gallery;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Paper;
using Misfits.Game.Paper.Retired;
using Misfits.Game.People.Captives;
using Misfits.Game.People.Letters;
using Misfits.Game.People.Teaching;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Measure;

/// <summary>The steps on the pages about people, in the largest company. All that only the page itself asks for is not known yet when it opens: that is what it costs the first time.</summary>
internal sealed partial class LagTest
{
    /// <summary>The best lesson of everybody is asked for at once, and whoever is picked is asked about anew.</summary>
    private Step Teaching()
    {
        Reading? game = null;
        return new("the teaching screen opens, and three are picked one after the other", async () =>
        {
            open.CloseAll();
            game = OnTheFort();
            await Settled();
        }, async () =>
        {
            TeachingPage page = new(kit, Playing(() => game!), TeachingPage.AtFirst, _ => { }, asked: null, _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full, null);
            await Whole(page);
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
            game = OnTheFort();
            await Settled();
        }, async () =>
        {
            CaptivesPage page = new(kit, Playing(() => game!), CaptivesPage.AtFirst with { IsCards = false }, _ => { }, _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full, null);
            await Whole(page);
            for (int frame = 0; frame < 40; frame++)
            {
                page.List.ScrollTo(frame * 45);
                await Wait(1);
            }
            page.Pick(game!.CaptivesView().Captives[^1].Who);
            await Wait(10);
        });
    }

    /// <summary>With a hundred letters, as many as it ever keeps. What a letter says comes from the disk.</summary>
    private Step MailRoom()
    {
        Reading? game = null;
        // The open game has them from its beginning.
        PaperTools tools = PaperTrial.ToolsOf(() => game);
        return new("the Mail Room opens and scrolls, another letter is opened, and all of it", async () =>
        {
            open.CloseAll();
            game = OnTheFort("old");
            await Settled();
        }, async () =>
        {
            MailRoomPage page = new(kit, open, Playing(() => game!), tools, MailRoomPage.AtFirst, _ => { }, _ => { }, _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full, null);
            await Whole(page);
            for (int frame = 0; frame < 40; frame++)
            {
                page.List.ScrollTo(frame * 45);
                await Wait(1);
            }
            page.List.Pick(page.View!.Letters[^1].Who);
            await Wait(20);
            open.Open(new EpilogueSheet(kit, open, tools, page.View.Letters[0].Who.Unit, () => { }), Layer.Popup);
            await Wait(40);
            open.CloseTop();
            await Wait(5);
        });
    }

    /// <summary>In the game the fort's page lies under every other and has always asked its own questions by then, so the step doesn't count them (agreed with folder 1).</summary>
    private static Reading OnTheFort(string company = "full")
    {
        Reading game = SomeCompany.Of(company);
        game.FortPageView(null);
        return game;
    }

    /// <summary>The player sees it only then.</summary>
    private async Task Whole(PageInParts page)
    {
        while (!page.IsWhole) await Wait(1);
        await Wait(10);
    }

    private static Playing Playing(Func<Reading> game) => new(game, _ => false, (_, _, _) => { }, _ => { }, _ => { });
}
