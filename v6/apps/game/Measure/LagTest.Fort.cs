using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.AllJobs;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit.Layers;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Measure;

/// <summary>The steps on the fort and its pages, all in the largest company.</summary>
internal sealed partial class LagTest
{
    /// <summary>One layer of the fort after the other, a room told about in those that do, and the building tree.</summary>
    private Step LayersAndTree()
    {
        FortPage? fort = null;
        Key<BuildingKind> told = Full.Toggles.Buildings[0].Building;
        return new("the fort's layers one after the other, and the building tree", async () =>
        {
            fort = OpenFort();
            await Wait(60);
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            foreach (Goes layer in new[] { Goes.JobsLayer, Goes.Toggles, Goes.DataView, Goes.Build })
            {
                fort!.Switch(layer);
                await Wait(12);
                if (layer is not (Goes.JobsLayer or Goes.Toggles)) continue;
                fort.Pick(told);
                await Wait(10);
            }
            fort!.ShowTree();
            await Wait(20);
            fort.StepBack();
            fort.Switch(Goes.Rooms);
            await Wait(20);
        });
    }

    private Step AllJobs()
    {
        JobsPage? page = null;
        return new("the Jobs screen: a building told about, the wide list, somebody carried over it", async () =>
        {
            open.CloseAll();
            page = new(kit, new(() => _company, _ => false, (_, _, _) => { }, _ => { }, _ => { }), _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full);
            await Wait(60);
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            page!.Pick(Full.Jobs[0].Building);
            await Wait(15);
            page.StepBack();
            await Wait(15);
            page.Widen();
            await Wait(15);
            page.StepBack();
            await Wait(15);
            page.Hand.Hold(_company.Roster().First(person => person.Place is not null && _company.WhyNotHeld(person.Unit) is null), page.Size / 2);
            for (int frame = 0; frame < 60; frame++)
            {
                page.Hand.Point(page.Size * new Vector2(.1f + frame / 75f, .3f + .3f * MathF.Sin(frame * .2f)));
                await Wait(1);
            }
            page.Hand.PutBack();
            await Wait(30);
        });
    }

    private Step Inside()
    {
        InsidePage? page = null;
        Key<BuildingKind> largest = _company.Buildings().Where(one => _company.Def(one.Kind).HasTiles).MaxBy(one => _company.Tiles(one.Kind))!.Kind;
        return new("the building with the most tiles: a good in hand, its upgrades, a free place pressed, the next building", async () =>
        {
            open.CloseAll();
            page = new(kit, open, new(() => _company, _ => false, (_, _, _) => { }, _ => { }, _ => { }), largest, _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full, null);
            await Wait(60);
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            ((TilesSheet)page!.Sheet!).Take(0);
            await Wait(15);
            page.Ask(page.View!.Seats[0]);
            await Wait(15);
            page.StepBack();
            page.Open(InsidePage.Part.Upgrades);
            await Wait(15);
            page.GoTo(page.View.Next);
            await Wait(20);
            page.Open(InsidePage.Part.Main);
            await Wait(15);
        });
    }

    private Step Goods()
    {
        GoodsPage? page = null;
        Forecast coming = _company.Forecast();
        return new("the Goods page with all goods: by tier, filtered, closed, and a good's popup", async () =>
        {
            open.CloseAll();
            page = new(kit, new(() => _company, _ => false, (_, _, _) => { }, _ => { }, _ => { }), _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full, coming);
            await Wait(60);
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            page!.Choose(page.Choice with { ShowsLocked = true });
            await Wait(15);
            page.Choose(page.Choice.By(GoodsOrder.Tier));
            await Wait(15);
            page.Choose(GoodsChoice.All.Turned(1));
            await Wait(15);
            page.Choose(GoodsChoice.All);
            page.Close(true);
            await Wait(15);
            GoodPopup.Open(kit, open, good => _company.GoodPopup(good, coming), new("potion"));
            await Wait(20);
            open.CloseTop();
            await Wait(15);
        });
    }

    /// <summary>All 55 buildings say what they think of the one in hand, and the Jobs layer comes and goes.</summary>
    private Step SomebodyIsCarried()
    {
        FortPage? fort = null;
        PersonView who = _company.Roster().First(person => person.Place is not null && _company.WhyNotHeld(person.Unit) is null);
        return new("somebody is lifted, carried over the whole fort and let go", async () =>
        {
            fort = OpenFort();
            await Wait(60);
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            Rect2 free = fort!.FreeForFort;
            fort.Hand!.Hold(who, free.GetCenter());
            for (int frame = 0; frame < 90; frame++)
            {
                fort.Hand.Point(free.Position + free.Size * new Vector2(.5f + .45f * MathF.Sin(frame * .21f), frame / 90f));
                await Wait(1);
            }
            fort.Hand.PutBack();
            await Wait(30);
        });
    }

    private FortPage OpenFort()
    {
        FortPage fort = new(kit, _ => { });
        open.Open(fort, Layer.Page);
        fort.CanPlay(new(() => _company, _ => false, (_, _, _) => { }, _ => { }, _ => { }));
        fort.Show(Full);
        return fort;
    }
}
