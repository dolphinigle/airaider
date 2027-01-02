using Godot;
using Misfits.Content;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.AllJobs;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Game.People;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;
using Misfits.Week;
using Misfits.Work;

namespace Misfits.Game.Fort;

/// <summary>The largest company's fort for the gallery: "fort", "fort-new" on a company's first day, and "fort-near", "fort-below", "fort-all", "fort-winter" in any season, "fort-taiga" on any land; "fort-jobs" the Jobs layer, "fort-toggles" the switches, each with "-room" and a room pressed, "fort-toggles-looks" every look of a switch, "fort-data" and "fort-data-gold" the data view; "fort-build" the Build layer (Build below); "fort-alljobs" the Jobs screen (AllJobs below); "fort-inside-smithy" a building (Inside below); "fort-goods", "fort-good-potion" (Goods below); "fort-market" (MarketTrial); "fort-held", "fort-refused", "fort-swap" with somebody in hand; with "-bare" the fort alone. After a colon the company (tools/saves), else "full".</summary>
internal static class FortTrial
{
    public static Control Of(KitTools kit, string view, Action<Goes> goes)
    {
        Reading game = kit.Book.Game ?? (view.Contains("new") ? SomeCompany.New() : SomeCompany.Of(view.Split(':') is [_, var company] ? company : "full"));
        view = view.Split(':')[0];
        FortPageView shown = game.FortPageView(coming: null);
        if (new[] { "spring", "summer", "autumn", "winter" }.FirstOrDefault(view.Contains) is { } season) shown = shown with { Fort = shown.Fort with { Season = new(season), HasSnow = season == "winter" } };
        if (LandTable.Of(kit.Tables).Lands.Keys.FirstOrDefault(land => view.Contains("-" + land)) is { } land) shown = shown with { Fort = shown.Fort with { Land = land } };
        if (view.Contains("waits")) shown = shown with { Menus = shown.Menus.Select(menu => menu.To == Goes.Fortune ? menu with { AwaitAnswer = 3 } : menu).ToSeq() };
        if (view.Contains("looks")) shown = shown with { Toggles = Looks(shown.Toggles) };
        if (view.StartsWith("fort-alljobs", StringComparison.Ordinal)) return AllJobs(kit, game, shown, view, goes);
        if (view.StartsWith("fort-inside", StringComparison.Ordinal)) return Inside(kit, game, shown, view, goes);
        if (view.StartsWith("fort-market", StringComparison.Ordinal)) return MarketTrial.Of(kit, game, view, goes);
        if (view.StartsWith("fort-good", StringComparison.Ordinal)) return Goods(kit, game, view, goes);
        if (view.StartsWith("fort-roster", StringComparison.Ordinal)) return Roster(kit, game, view, goes);
        Control page;
        FortStage stage;
        if (view.EndsWith("-bare", StringComparison.Ordinal))
        {
            page = stage = new(kit);
            page.Ready += () => _ = stage.Show(shown.Fort);
        }
        else
        {
            FortPage whole = new(kit, goes);
            (page, stage) = (whole, whole.Stage);
            whole.CanPlay(new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { }));
            page.Ready += () =>
            {
                whole.Show(shown);
                whole.Jobs.MakeAll();
                if (view.Contains("jobs")) whole.Switch(Goes.JobsLayer);
                if (view.Contains("toggles")) whole.Switch(Goes.Toggles);
                if (view.Contains("data")) whole.Switch(Goes.DataView);
                if (view.Contains("gold")) whole.Data.Pick(DataOf.Gold);
                if (view.Contains("room")) whole.Pick(view.Contains("toggles") ? shown.Toggles.Buildings[0].Building : shown.Jobs.First(plate => plate.Number?.Kind == PlateKind.Goods).Building);
                if (view.Contains("build")) Build(whole, game, view);
                if (view.Contains("held")) Hold(whole, game, place => place.Gain, (_, _) => null);
                if (view.Contains("refused")) Hold(whole, game, place => place.WhyNot is null ? Amount.Zero : Amount.Of(1), (_, _) => null);
                if (view.Contains("swap")) Hold(whole, game, place => place.Out is null ? Amount.Zero : Amount.Of(1), (plates, building) => plates.First(plate => plate.Building == building).Seats.Select(seat => seat.Who?.Unit).First(unit => unit is not null));
            };
        }
        page.Ready += () =>
        {
            if (view.Contains("all")) stage.ShowAll();
            if (view.Contains("near")) stage.LookAt(new(4000, -1100), .55f);
            if (view.Contains("below")) stage.LookAt(new(4000, 700), .4f);
            if (view.Split("-at-") is [_, var at]) LookAsInTheMock(stage, [.. at.Split(':')[0].Replace("-bare", "", StringComparison.Ordinal).Split('_').Select(number => float.Parse(number, System.Globalization.CultureInfo.InvariantCulture))]);
        };
        return page;
    }

    /// <summary>"-at-100_50_2": the camera of the land's moving mock (E-0700): so far to the right, so far down, so near.</summary>
    private static async void LookAsInTheMock(FortStage stage, float[] at)
    {
        while (stage.Layout is null || stage.Size.X <= 0) await stage.ToSignal(stage.GetTree(), SceneTree.SignalName.ProcessFrame);
        float rest = stage.Size.X / LandPlace.PageWide, scale = at[2] * rest / LandPicture.Unit;
        stage.LookAt(new(stage.Layout.GateAt + at[0] * LandPicture.Unit, LandPicture.DownAt(at[1], rest, scale, stage.Size)), scale);
    }

    /// <summary>The Jobs screen: "-wide" with the list over the whole page, "-picked" with a building that is told about, "-held" with somebody in hand.</summary>
    private static JobsPage AllJobs(KitTools kit, Reading game, FortPageView shown, string view, Action<Goes> goes)
    {
        JobsPage page = new(kit, new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { }), goes, () => { });
        page.Ready += async () =>
        {
            page.Show(shown);
            if (view.Contains("wide")) page.Widen();
            if (view.Contains("picked")) page.Pick(shown.Jobs.First(plate => plate.Number?.Kind == PlateKind.Goods).Building);
            if (!view.Contains("held")) return;
            for (int frame = 0; frame < 3; frame++) await page.ToSignal(page.GetTree(), SceneTree.SignalName.ProcessFrame);
            page.Hand.Hold(game.Roster().First(person => person.Place is not null && game.WhyNotHeld(person.Unit) is null), new(620, 300));
        };
        return page;
    }

    /// <summary>A building from inside: "fort-inside-smithy", any building's key; "-upgrades" its other page, "-beds" the Dormitory's rooms, "-brush" with a good in hand, "-plate" with who gets the first good, "-who" with a place pressed, "-taught" with a lesson in every place, "-staffed" with somebody at its first job, "-swap" with somebody idle in hand over a guest; the Embassy with "-northern-jarldom", any faction's key, and its envoy.</summary>
    private static InsidePage Inside(KitTools kit, Reading game, FortPageView shown, string view, Action<Goes> goes)
    {
        Key<BuildingKind> building = game.Buildings().Select(one => one.Kind).Where(kind => view.Contains("-" + kind.Name)).OrderByDescending(kind => kind.Name.Length).First();
        if (view.Contains("taught"))
        {
            (Rules rules, game) = SomeCompany.ToPlay("full");
            foreach (Command start in TeachingTrial.Lessons(() => game)) game = rules.Read(rules.Apply(game, start).State);
            (kit.Book.Game, shown) = (game, game.FortPageView(coming: null));
        }
        if (view.Contains("staffed"))
        {
            (Rules rules, game) = SomeCompany.ToPlay("full");
            Seat seat = new(building, game.Def(building).Jobs[0].Name);
            Command gives = game.Mercs().OrderBy(unit => game.SeatOf(unit) is null).Select(unit => new GiveJob(unit, seat)).First(give => game.Refuse(give) is null);
            game = rules.Read(rules.Apply(game, gives).State);
            (kit.Book.Game, shown) = (game, game.FortPageView(coming: null));
        }
        InsidePage page = new(kit, new(new Control(), _ => { }), new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { }) { Greetings = faction => new EnvoyWords(ContentHere.Folder, "en").GreetingsOf(game, faction) }, building, goes, _ => { }, () => { });
        page.Ready += async () =>
        {
            for (int frame = 0; frame < 2; frame++) await page.ToSignal(page.GetTree(), SceneTree.SignalName.ProcessFrame);
            page.Show(shown, null);
            if (view.Contains("upgrades")) page.Open(InsidePage.Part.Upgrades);
            if (view.Contains("opened")) page.OpenUpgrade(ToOpen(page.View!.Upgrades, view));
            if (view.Contains("beds")) page.Open(InsidePage.Part.Beds);
            if (view.Contains("plate") && page.Sheet is NeedSheet need) need.Ask(page.View!.Need!.Plates[0]);
            if (view.Contains("brush") && page.Sheet is TilesSheet tiles) tiles.Take(0);
            if (view.Contains("swap")) await HoldOverAGuest(page);
            if (page.View!.Embassy is { } embassy && embassy.Factions.FirstOrDefault(faction => view.Contains("-" + faction.Key.Name)) is { } open)
            {
                page.OpenFaction(open.Key);
                while (page.Embassy!.Scene.Bubble is null) await page.ToSignal(page.GetTree(), SceneTree.SignalName.ProcessFrame);
                page.Embassy.Scene.Finish();
            }
            if (view.Contains("who")) page.Ask(page.View!.Seats.First());
        };
        return page;
    }

    /// <summary>"-opened" a good the building can learn to make, "-opened-toggle" a toggle, "-opened-own" one of its own.</summary>
    private static UpgradeView ToOpen(UpgradesView upgrades, string view)
    {
        UpgradeSort sort = view.Contains("toggle") ? UpgradeSort.Toggle : view.Contains("own") ? UpgradeSort.Own : UpgradeSort.Good;
        return upgrades.Tiers.SelectMany(tier => tier.Upgrades).Where(one => one.Sort == sort).OrderBy(one => one.State == UpgradeState.Bought).First();
    }

    private static async Task HoldOverAGuest(InsidePage page)
    {
        (PersonView held, PersonView guest) = (page.View!.Holiday!.Idle[0].Who, page.View.Holiday.Places[1].Guests[0].Who);
        Control? Card() => page.Idlers.CardOf(held.Unit) is null ? null : (page.Sheet as HolidaySheet)?.CardOf(guest.Unit);
        while (Card() is null) await page.ToSignal(page.GetTree(), SceneTree.SignalName.ProcessFrame);
        page.Hand.Hold(held, Card()!.GetGlobalRect().GetCenter());
    }

    /// <summary>The Roster: "fort-roster" in cards, "-rows" in rows.</summary>
    private static RosterPage Roster(KitTools kit, Reading game, string view, Action<Goes> goes)
    {
        RosterPage page = new(kit, new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { }), PeopleListState.AtFirst with { IsCards = !view.Contains("rows") }, _ => { }, _ => { }, goes, () => { });
        page.Ready += () => page.Show(game.FortPageView(coming: null), coming: null);
        return page;
    }

    /// <summary>The Goods page with a week that is foreseen: "fort-goods", "-locked" with every good, "-tier" by tier, "-stock" in one run, "-closed" with all groups closed, "-bad" only what is out or short, "-trouble" with many that are; "fort-good-potion" the popup of any good.</summary>
    private static Control Goods(KitTools kit, Reading game, string view, Action<Goes> goes)
    {
        Forecast coming = game.Forecast();
        if (!view.StartsWith("fort-goods", StringComparison.Ordinal))
        {
            OpenThings open = new(new ColorRect { Color = Colours.Low }, _ => { });
            open.Ready += () => GoodPopup.Open(kit, open, good => game.GoodPopup(good, coming), new(view["fort-good-".Length..].Replace("-new", "")));
            return open;
        }
        GoodsPage page = new(kit, new(() => game, _ => false, (_, _, _) => { }, _ => { }, _ => { }), goes, () => { });
        page.Ready += () =>
        {
            page.Show(game.FortPageView(coming), coming);
            if (view.Contains("trouble")) page.Show(Troubled(game.GoodsPage(coming)));
            if (view.Contains("locked")) page.Choose(page.Choice with { ShowsLocked = true });
            if (view.Contains("tier")) page.Choose(page.Choice.By(GoodsOrder.Tier));
            if (view.Contains("stock")) page.Choose(page.Choice.By(GoodsOrder.Stock));
            if (view.Contains("bad")) page.Choose(page.Choice.Turned(GoodsState.OutOrShort));
            if (view.Contains("closed")) page.Close(true);
        };
        return page;
    }

    /// <summary>Of every four goods one is out, one short and one gone in two weeks.</summary>
    private static GoodsPageView Troubled(GoodsPageView page)
    {
        int next = 0;
        return new(page.Makers.Select(maker => maker with { Goods = maker.Goods.Select(card => card with { Good = Looks(card.Good) }).ToSeq() }).ToSeq());

        GoodView Looks(GoodView good) => (next++ % 4) switch
        {
            0 => good with { Stock = Amount.Zero, Needed = Amount.Of(12), Made = Amount.Zero, Missing = Amount.Of(12), Change = Amount.Zero },
            1 => good with { Stock = Amount.Of(3), Needed = Amount.Of(20), Made = Amount.Zero, Missing = Amount.Of(17), Change = Amount.Of(-3) },
            2 => good with { Stock = Amount.Of(25), Needed = Amount.Of(12), Made = Amount.Zero, Missing = Amount.Zero, Change = Amount.Of(-12) },
            _ => good,
        };
    }

    /// <summary>The six looks of a toggle, one after the other.</summary>
    private static TogglesView Looks(TogglesView all)
    {
        int next = 0;
        return all with
        {
            Buildings = all.Buildings.Select(building => building with
            {
                Toggles = building.Toggles.Select(toggle => toggle with { State = (ToggleState)(next++ % 6), Price = [new(Stock.Holdings.Gold, toggle.Good.Name, Amount.Of(155), IsShort: next % 4 == 0, Amount.Of(20))] }).ToSeq(),
            }).ToSeq(),
        };
    }

    /// <summary>"fort-build" with nothing in hand, "-sign" with one that can be built, "-locked", "-place" with an empty place pressed, "-lifted" with a room in hand, "-tree" the building tree.</summary>
    private static async void Build(FortPage page, Reading game, string view)
    {
        page.Switch(Goes.Build);
        for (int frame = 0; frame < 8; frame++) await page.ToSignal(page.GetTree(), SceneTree.SignalName.ProcessFrame);
        SignView[] signs = [.. game.BuildView().Families.SelectMany(family => family.Signs)];
        if (view.Contains("sign")) page.Build.Pick((signs.FirstOrDefault(sign => sign.State == SignState.CanBuild) ?? signs.First(sign => sign.State == SignState.Short)).Building);
        if (view.Split("-tree") is [_, var picked]) page.ShowTree(picked.Length > 1 ? new(picked[1..]) : null);
        if (view.Contains("locked")) page.Build.Pick(signs.Last(sign => sign.State == SignState.Locked).Building);
        if (view.Contains("place")) page.Build.Press(page.Build.Marks.First(mark => mark.Kind == PlaceKind.Empty).Where);
        if (view.Contains("lifted")) page.Build.Lift(page.Build.Marks.Last(mark => mark.Kind == PlaceKind.Room).Where);
    }

    /// <summary>Somebody at work hangs over the seen room of which most can be said.</summary>
    private static async void Hold(FortPage page, Reading game, Func<PlaceView, Amount> most, Func<Seq<BuildingPlateView>, Key<BuildingKind>, Id<Unit>?> onto)
    {
        for (int frame = 0; frame < 3; frame++) await page.ToSignal(page.GetTree(), SceneTree.SignalName.ProcessFrame);
        PersonView who = game.Roster().First(person => person.Place is not null && game.WhyNotHeld(person.Unit) is null);
        FortRoom[] seen = [.. page.Stage.Layout!.Rooms.Where(room => room.Room.Building is not null && page.FreeForFort.GrowIndividual(0, -80, 0, -80).Encloses(page.Stage.OnPage(room.Frame)))];
        FortRoom over = seen.MaxBy(room => most(game.PlaceFor(who.Unit, room.Room.Building!.Value)))!;
        Vector2 middle = page.Stage.OnPage(over.Frame).GetCenter();
        page.Hand!.Hold(who, middle);
        await page.ToSignal(page.GetTree(), SceneTree.SignalName.ProcessFrame);
        if (onto(game.JobPlates(coming: null), over.Room.Building!.Value) is { } other && page.Jobs.PlaceOf(other) is { } card) page.Hand.Hold(who, card);
    }
}
