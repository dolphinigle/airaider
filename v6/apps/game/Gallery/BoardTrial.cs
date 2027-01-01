using Godot;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Quests;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>
/// The quest board of the company "quest" (tools/saves), whose squad is picked for one of them; it can be played, and nothing of it is saved:
/// <c>--kit=board</c>, <c>squad</c> for the squad's page, <c>items</c> with the battle items open.
/// </summary>
internal sealed partial class BoardTrial : Node
{
    private readonly GameSession _game = SomeCompany.SessionOf("quest");
    private readonly QuestsPage _page;
    private long _seen = -1;

    private BoardTrial(KitTools kit, Action closes)
    {
        kit.Book.Game = _game.Reading;
        _page = new(kit, new(() => _game.Reading, command => _game.Do(command).Refused is null, (_, _, _) => { }, _ => { }, _ => { }), new(quest => _game.Ask(Chances.OfCard, quest), quest => _game.Ask(Fitting.OfCard, quest)), _ => { }, closes);
    }

    /// <returns>Whether every chance on it is worked out.</returns>
    public static Func<bool> Open(KitTools kit, OpenThings open, string view)
    {
        BoardTrial trial = new(kit, open.CloseTop);
        trial._page.AddChild(trial);
        open.Open(trial._page, Layer.Page);
        trial.Show();
        if (view != "board" && trial._game.Reading.PlanNow().Quest is { } quest) trial._page.OpenSquad(quest);
        if (view == "items") trial._page.OpenItems(1);
        return () => trial._game.Reading.QuestBoardView().Notices.All(notice => trial._game.Ask(Chances.OfCard, notice.Id).IsKnown);
    }

    public override void _Process(double delta)
    {
        _game.CollectAnswers();
        if (_game.Moment != _seen) Show();
    }

    private void Show()
    {
        _seen = _game.Moment;
        ((IOpenPage)_page).Show(_game.Reading.FortPageView(null), null);
    }
}
