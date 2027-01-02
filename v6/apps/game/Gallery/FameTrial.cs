using Godot;
using Misfits.Core;
using Misfits.Game.Fame;
using Misfits.Game.Fortune.Reveal;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The Prestige screens: <c>--kit=prestige</c> the menu, <c>step</c> a small step, <c>tier</c> a new tier, each after a colon with the company (tools/saves), else "full".
/// What was reached is taken from its ladder, as no saved week ends with the step that is looked at; the painting is painted for it.
/// </summary>
internal static class FameTrial
{
    private const int StepsShown = 2, MostOpened = 3;

    /// <returns>Whether the painting hangs.</returns>
    public static Func<bool> Open(Node on, KitTools kit, OpenThings open, string view)
    {
        string[] parts = view.Split(':');
        PlayedCompany company = new(kit, parts.ElementAtOrDefault(1) ?? "full");
        PrestigePageView page = company.Game.PrestigePage();
        TierOnWall held = page.Tiers[page.Now ?? 0];
        if (parts[0] == "step")
        {
            RungView[] small = [.. held.Rungs.Skip(1).Take(StepsShown)];
            SmallStepBox.Open(kit, open, new(held.Key, small[^1].At, small.SelectMany(one => one.Gives).ToSeq(), small.SelectMany(one => one.Opens).ToSeq(), (Amount.Of(5), Amount.Of(6))));
            return () => true;
        }
        string? painted = null;
        bool isTried = false;
        Paintings paintings = new(Path.Combine(Path.GetTempPath(), "misfits-paintings"), tier => tier == held.Key ? painted : null);
        if (parts[0] == "tier")
        {
            Seq<FaceView> who = company.Game.Roster().Select(one => new FaceView(one.Unit, one.Name, one.Look, one.Star)).ToSeq();
            IReadOnlyList<(Id<Unit>, Greeting)> says = [.. who.Take(3).Select(one => (one.Unit, new Greeting(kit.Book.Say(Line.Of("gallery/ask/title")), null, null)))];
            Paint();
            NewTierPage hall = new(kit, new(held.Key, held.Name, held.Week ?? 1, held.Order - 1, held.Order, (Amount.Of(8), Amount.Of(9)), [held.Key], who) { Opens = held.Rungs.SelectMany(rung => rung.Opens).Take(MostOpened).ToSeq() }, () => paintings.Of(held.Key), Task.FromResult(says), _ => { }, open.CloseTop);
            open.Open(hall, Layer.Page);
            return () => hall.IsUncovered;
        }
        PrestigeMenu menu = new(kit, company.Playing, paintings, _ => { }, _ => { }, open.CloseTop);
        open.Open(menu, Layer.Page);
        company.Shows(menu);
        Paint();
        return () => isTried;

        async void Paint()
        {
            painted = await paintings.Paint(on, kit, company.Game.FortPageView(coming: null).Fort);
            isTried = true;
            if (open.IsGroundOnTop || parts[0] == "tier") return;
            // It hangs there as soon as the page is shown anew.
            open.CloseTop();
            menu = new(kit, company.Playing, paintings, _ => { }, _ => { }, open.CloseTop);
            open.Open(menu, Layer.Page);
            company.Shows(menu);
        }
    }
}
