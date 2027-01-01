using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>The quest board of the company "quest" (tools/saves), a squad picked for one of them: <c>--kit=board</c>.</summary>
internal static class BoardTrial
{
    /// <param name="isSquad">The page of its squad.</param>
    public static void Open(KitTools kit, OpenThings open, bool isSquad)
    {
        Reading game = SomeCompany.Of("quest");
        Dictionary<Id<Quest>, QuestChance?> chances = game.Board().ToDictionary(quest => quest.Id, quest => game.Get(Chances.OfCard, quest.Id));
        QuestsPage page = new(kit, new(() => game, _ => false, (_, _, _) => { }, _ => { }), new(quest => new(chances[quest], IsKnown: true, IsBeingWorkedOut: false), quest => new(game.Get(Fitting.OfCard, quest), IsKnown: true, IsBeingWorkedOut: false)), _ => { }, open.CloseTop);
        open.Open(page, Layer.Page);
        ((IOpenPage)page).Show(game.FortPageView(null), null);
        if (isSquad && game.PlanNow().Quest is { } quest) page.OpenSquad(quest);
    }
}
