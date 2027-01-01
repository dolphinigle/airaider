using Godot;
using Misfits.Game.Asked;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>Asking what something is: on somebody's own page, and inside a popup.</summary>
internal sealed partial class KitTrial
{
    private async Task Asking(OpenGame game)
    {
        game.OpenPerson(game.Reading!.Roster()[0].Unit);
        await Settle(40);
        OwnPaper.Spot[] spots = [.. All<OwnPaper.Spot>()];
        Must(spots.Length > 5, "what somebody is can be pressed on their page", spots.Length);
        // The first is their people, and a human has nothing of it; then come the attributes.
        await Click(Middle(spots[1]));
        await Settle(20);
        Must(All<ThingPopup>().Count() == 1, "a press on it opens its popup");
        FactRow[] facts = [.. All<FactRow>()];
        await Click(Middle(facts.First(fact => fact.MouseFilter == Control.MouseFilterEnum.Stop)));
        await Settle(20);
        Must(All<ThingPopup>().Count() == 1 && All<FactRow>().All(fact => !facts.Contains(fact)), "what is pressed inside it opens in its place");
        await Key(Godot.Key.Escape);
        Must(!All<ThingPopup>().Any() && All<PersonPopup>().Any(), "Escape closes all of it, and the person is still there");
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "and then the person");

        IEnumerable<T> All<T>() where T : Node => open.FindChildren("*", owned: false).OfType<T>();
    }
}
