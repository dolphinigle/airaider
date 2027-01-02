using Misfits.Content;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Screens;
using Misfits.Quests;
using Misfits.Session;
using Misfits.Views;

namespace Misfits.Game.Playback;

/// <summary>Shows the quest of a week that has just been worked out, before the player is back on the fort.</summary>
internal sealed class WeekPlayback(KitTools kit, OpenThings open, PeopleWords people)
{
    private const string Speed = "playback/speed", Auto = "playback/auto";
    private readonly QuestWords _quests = new(ContentHere.Folder, "en");
    private readonly EnemyWords _enemies = new(ContentHere.Folder, "en");
    private (QuestShow Show, Task<ShowWords> Words)? _coming;
    private bool _isOver;

    /// <summary>None: it is played without a sound.</summary>
    public PlaySounds? Sounds { private get; set; }

    /// <summary>What was heard as the squad was sent: neither it nor whoever shouted it opens the quest.</summary>
    public Shout? Shouted { private get; set; }

    /// <summary>What whoever asks for this quest has written on its notice.</summary>
    public Task<string?> AskedFor(Quest quest) => Task.Run(() => _quests.NoticeOf(quest));

    /// <summary>It covers the whole page.</summary>
    public bool IsOpen { get; private set; }

    /// <summary>Asked once a picture from the moment the week is there. It opens the quest when its words are found, and says yes when it has been watched.</summary>
    public bool IsOver(GameSession game, Seq<Fact> facts)
    {
        if (IsOpen) return false;
        if (!_isOver && _coming is null && game.Reading.QuestShow(game.WeekReading, facts) is { } show) _coming = (show, ShowWords.Of(show, game.Reading, people, _quests, _enemies, Shouted));
        if (!_isOver && _coming is var (watched, words))
        {
            if (!words.IsCompleted) return false;
            if (words.Exception is not { } fault)
            {
                Open(game, watched, words.Result);
                return false;
            }
            // A quest that can't be shown must not keep the player from their game.
            game.Report(fault);
        }
        (_coming, _isOver, Shouted) = (null, false, null);
        return true;
    }

    private void Open(GameSession game, QuestShow show, ShowWords words)
    {
        IsOpen = true;
        Pace pace = new() { Speed = game.Desk.Get(Speed, Pace.Speeds[0]), IsAuto = game.Desk.Get(Auto, otherwise: true) };
        Reading before = game.Reading;
        QuestPlayer player = new(PlayTools.Of(kit, show, before.FortView(), words, Sounds?.Heard, now => game.Ask(Chances.OnTheWay, now) is { IsKnown: true } known ? known.Last : null), skill => before.NameOf(skill), pace, Sounds, () =>
        {
            game.Desk.Set(Speed, pace.Speed);
            game.Desk.Set(Auto, pace.IsAuto);
            open.CloseTop();
            (IsOpen, _isOver) = (false, true);
        });
        open.Open(player, Layer.Page, onEscape: player.Escape);
    }
}
