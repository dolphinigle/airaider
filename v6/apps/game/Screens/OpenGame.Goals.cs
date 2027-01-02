using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Fort.Page.AllJobs;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Goals;
using Misfits.Finds;
using Misfits.NewGame;
using Misfits.Quests;
using Misfits.Records;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Screens;

/// <summary>The goals: what opens by itself as they are done and appear, and where their steps lead (goals.md).</summary>
internal sealed partial class OpenGame
{
    /// <summary>So long the player stands on the fort before a goal speaks up.</summary>
    private const double Breath = .5;

    private readonly Queue<Fact> _ofGoals = [];
    private GoalBox? _goal;
    private double _stood;

    /// <summary>Whether anything opens by itself over the fort. Only a trial turns it off.</summary>
    internal bool SpeaksUp { get; set; } = true;

    private void Note(Seq<Fact> facts)
    {
        foreach (Fact fact in facts.Where(fact => fact is GoalDone or GoalOpened)) _ofGoals.Enqueue(fact);
    }

    /// <summary>One after the other, and only once the player is back on the fort: nothing interrupts what they do elsewhere.</summary>
    private void SpeakUp(GameSession game, double delta)
    {
        _stood = SpeaksUp && (_ofGoals.Count > 0 || _newMenus.Length > 0) && _open.IsGroundOnTop && !_open.IsPointing && _page.IsAtRest ? _stood + delta : 0;
        if (_stood < Breath) return;
        _stood = 0;
        if (!_ofGoals.TryDequeue(out Fact? ofGoal))
        {
            ShowNewMenus(game);
            return;
        }
        switch (ofGoal)
        {
            case GoalDone done: GoalDoneBox.Open(_kit, _open, game.Reading.GoalDoneView(done.Goal), OpenGoal); break;
            case GoalOpened { Goal: var goal } when !game.Reading.IsDone(goal): OpenGoal(goal); break;
        }
    }

    private AchievementsKept Achieved => new(_profile);

    private GoalActions Acts => new(Lead, command => Do(command), ShowTheWay);

    /// <summary>All that the player has for a person they make themselves, from every game.</summary>
    private int PointsForYourself() => _game is { } game ? game.Reading.Budget(Kept.Of(game.Reading, _profile.All.Select(entry => entry.What), last: null)) : 0;

    private void OpenGoal(Key<Goal> goal) => _goal = GoalBox.Open(_kit, _open, Acts, () => _game?.Reading is { } now && !now.IsDone(goal) ? now.GoalView(goal) : null);

    /// <summary>To where a step can be done. Its card closes for it; the menu waits under the page it leads to.</summary>
    private void Lead(GoalWay way)
    {
        if (_goal is { } card && IsInstanceValid(card) && _open.IsOnTop(card)) _open.CloseTop();
        switch (way)
        {
            case GoalWay.ToPage { Page: Goes.Rooms or Goes.Toggles } layer:
                _open.CloseAll();
                _page.ShowLayer(layer.Page);
                break;
            case GoalWay.ToPage page: Go(page.Page); break;
            case GoalWay.ToBuild(var family, var building):
                _open.CloseAll();
                _page.ToBuild(family, building);
                break;
            case GoalWay.ToBuilding(var building, var isToUpgrades):
                Inside(building);
                if (isToUpgrades && _pages is [.., InsidePage inside]) inside.Open(InsidePage.Part.Upgrades);
                break;
            case GoalWay.ToJobs(var building):
                Go(Goes.Jobs);
                if (building is not null && _pages is [.., JobsPage jobs]) jobs.Pick(building);
                break;
            case GoalWay.ToSquad:
                // Straight to the squad, which the board's help says nothing of.
                if (_game?.Reading.PlanNow().Quest is not { } quest) Go(Goes.Quests);
                else
                {
                    OpenBoard();
                    if (_pages is [.., QuestsPage quests]) quests.OpenSquad(quest);
                }
                break;
            case GoalWay.ToRecruits when _game?.Reading.WhoWaits().Count > 0: WhoStays(); break;
            case GoalWay.ToRecruits: Go(Goes.Fortune); break;
            default: throw new ArgumentOutOfRangeException(nameof(way), way, "Nobody knows the way.");
        }
    }
}
