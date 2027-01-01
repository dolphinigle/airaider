using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.AllJobs;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The largest company's fort for the gallery: "fort", "fort-new" on a company's first day, and "fort-near", "fort-below", "fort-all", "fort-winter"; "fort-jobs" the Jobs layer, "fort-toggles" the switches, each with "-room" and a room pressed, "fort-toggles-looks" every look of a switch, "fort-data" and "fort-data-gold" the data view; "fort-build" the Build layer (Build below); "fort-alljobs" the Jobs screen (AllJobs below); "fort-inside-smithy" a building (Inside below); "fort-held", "fort-refused", "fort-swap" with somebody in hand; with "-bare" the fort alone.</summary>
internal static class FortTrial
{
    public static Control Of(KitTools kit, string view, Action<Goes> goes)
    {
        Reading game = kit.Book.Game ?? (view.Contains("new") ? SomeCompany.New() : SomeCompany.Of("full"));
        FortPageView shown = game.FortPageView(coming: null);
        if (view.Contains("winter")) shown = shown with { Fort = shown.Fort with { Season = new("winter"), HasSnow = true } };
        if (view.Contains("looks")) shown = shown with { Toggles = Looks(shown.Toggles) };
        if (view.StartsWith("fort-alljobs", StringComparison.Ordinal)) return AllJobs(kit, game, shown, view, goes);
        if (view.StartsWith("fort-inside", StringComparison.Ordinal)) return Inside(kit, game, shown, view, goes);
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
            whole.CanPlay(new(() => game, _ => false, (_, _, _) => { }, _ => { }));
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
        };
        return page;
    }

    /// <summary>The Jobs screen: "-wide" with the list over the whole page, "-picked" with a building that is told about, "-held" with somebody in hand.</summary>
    private static JobsPage AllJobs(KitTools kit, Reading game, FortPageView shown, string view, Action<Goes> goes)
    {
        JobsPage page = new(kit, new(() => game, _ => false, (_, _, _) => { }, _ => { }), goes, () => { });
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

    /// <summary>A building from inside: "fort-inside-smithy", any building's key; "-upgrades" its other page, "-brush" with a good in hand, "-who" with a place pressed.</summary>
    private static InsidePage Inside(KitTools kit, Reading game, FortPageView shown, string view, Action<Goes> goes)
    {
        Key<BuildingKind> building = game.Buildings().Select(one => one.Kind).Where(kind => view.Contains("-" + kind.Name)).OrderByDescending(kind => kind.Name.Length).First();
        InsidePage page = new(kit, new(new Control(), _ => { }), new(() => game, _ => false, (_, _, _) => { }, _ => { }), building, goes, () => { });
        page.Ready += async () =>
        {
            for (int frame = 0; frame < 2; frame++) await page.ToSignal(page.GetTree(), SceneTree.SignalName.ProcessFrame);
            page.Show(shown, null);
            if (view.Contains("upgrades")) page.OpenUpgrades(true);
            if (view.Contains("brush") && page.Sheet is TilesSheet tiles) tiles.Take(0);
            if (view.Contains("who")) page.Ask(page.View!.Seats.First());
        };
        return page;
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
        if (view.Contains("tree")) page.ShowTree();
        if (view.Contains("locked")) page.Build.Pick(signs.Last(sign => sign.State == SignState.Locked).Building);
        if (view.Contains("place")) page.Build.Press(page.Build.Marks.First(mark => mark.Kind == PlaceKind.Empty).Where);
        if (view.Contains("lifted")) page.Build.Press(page.Build.Marks.Last(mark => mark.Kind == PlaceKind.Room).Where);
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
