using Godot;
using Misfits.Core;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Screens;
using Misfits.Quests;
using Misfits.Session;
using Misfits.Stock;
using Misfits.Trade;
using Misfits.Views;
using Misfits.Week;

namespace Misfits.Game.Board;

/// <summary>What takes a moment to work out about a quest.</summary>
/// <param name="Chance">With the squad that is planned for it, or the one that fits best.</param>
/// <param name="Fits">That squad.</param>
/// <param name="Shouts">What one of the planned squad shouts as it is sent. None: nothing.</param>
/// <param name="Hears">Their voice with it.</param>
/// <param name="Asks">What whoever asks for a quest has written on its notice.</param>
internal sealed record QuestAnswers(Func<Id<Quest>, Answer<QuestChance?>> Chance, Func<Id<Quest>, Answer<Seq<Goer>>> Fits, Func<Task<Shout?>> Shouts, Action<Shout> Hears, Func<Quest, Task<string?>> Asks);

/// <summary>The quest board, and over it the page of the squad for the quest that is picked.</summary>
internal sealed partial class QuestsPage : Control, IOpenPage
{
    private readonly TopBar _bar;
    private readonly BoardPage _board;
    private readonly SquadPage _squad;
    private readonly Playing _playing;
    private GoodsBarView? _goods;

    public QuestsPage(KitTools kit, Playing playing, QuestAnswers answers, Action<Goes> goes, Action helps, Action closes, Action toFort, bool isWarRoomNew = false)
    {
        _playing = playing;
        _bar = new(kit, goes);
        _board = new(kit, playing, answers, GoodOf, OpenSquad, helps, () => ToWarRoom(goes), closes) { IsWarRoomNew = isWarRoomNew };
        _squad = new(kit, playing, answers, toFort, () => ShowSquad(false)) { Visible = false };
    }

    public override void _Ready()
    {
        foreach (Control part in new Control[] { _board, _squad, _bar }) AddChild(part);
        Resized += Place;
        Place();
    }

    void IOpenPage.Show(FortPageView fort, Forecast? coming)
    {
        _bar.Show(fort.Bar);
        _goods = fort.Goods;
        ShowNow();
    }

    public bool StepBack()
    {
        if (!_squad.Visible) return _board.StepBack();
        if (!_squad.StepBack()) ShowSquad(false);
        return true;
    }

    /// <summary>The one of which the newspaper told.</summary>
    internal void Pick(Id<Quest> quest)
    {
        if (_playing.Game()?.PlanNow().Quest != quest) _playing.Does(new PickQuest(quest));
    }

    /// <summary>The drawer of this side quest, on the board.</summary>
    internal void OpenSide(Id<SideQuest> quest)
    {
        ShowSquad(false);
        _board.OpenSide(quest);
    }

    /// <summary>For this quest, which is picked first if it isn't yet.</summary>
    internal void OpenSquad(Id<Quest> quest)
    {
        if (_playing.Game()?.PlanNow().Quest != quest && !_playing.Does(new PickQuest(quest))) return;
        ShowSquad(true);
    }

    /// <summary>The squad is sent, as its button does.</summary>
    internal void Send() => _squad.Send();

    /// <summary>What this one of the squad could carry.</summary>
    internal void OpenItems(int place) => _squad.OpenItems(place);

    private void ToWarRoom(Action<Goes> goes)
    {
        _board.IsWarRoomNew = false;
        goes(Goes.WarRoom);
    }

    private void ShowSquad(bool isOpen)
    {
        // What is covered isn't drawn.
        (_squad.Visible, _board.Visible) = (isOpen, !isOpen);
        ShowNow();
    }

    private void ShowNow()
    {
        if (_playing.Game() is not { } game) return;
        if (_squad.Visible && game.SquadSheet() is not null) _squad.ShowNow(game);
        else
        {
            (_squad.Visible, _board.Visible) = (false, true);
            _board.ShowNow(game);
        }
    }

    private GoodView? GoodOf(Key<Good> good) => _goods?.Makers.SelectMany(maker => maker.Goods).FirstOrDefault(one => one.Good == good);

    private void Place()
    {
        _bar.Size = new(Size.X, TopBar.High);
        foreach (Control part in new Control[] { _board, _squad }) (part.Position, part.Size) = (new(0, TopBar.High), new(Size.X, Size.Y - TopBar.High));
    }
}
