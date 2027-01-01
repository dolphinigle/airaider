using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Fort;

/// <summary>The largest company's fort for the gallery: "fort", "fort-new" on a company's first day, and "fort-near", "fort-below", "fort-all", "fort-winter"; "fort-jobs" the Jobs layer; "fort-held", "fort-refused", "fort-swap" with somebody in hand; with "-bare" the fort alone.</summary>
internal static class FortTrial
{
    public static Control Of(KitTools kit, string view, Action<Goes> goes)
    {
        Reading game = kit.Book.Game ?? (view.Contains("new") ? SomeCompany.New() : SomeCompany.Of("full"));
        FortPageView shown = game.FortPageView(coming: null);
        if (view.Contains("winter")) shown = shown with { Fort = shown.Fort with { Season = new("winter"), HasSnow = true } };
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
            whole.CanMove(new(() => game, _ => false, (_, _, _) => { }));
            page.Ready += () =>
            {
                whole.Show(shown);
                whole.Jobs.MakeAll();
                if (view.Contains("jobs")) whole.Switch(Goes.JobsLayer);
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
