using System.Diagnostics;
using Godot;
using Misfits.Core;
using Misfits.Game.Board;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Quests;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>The whole way of a week's quest, by presses alone: one is called back, another chosen, its squad picked and sent, and the week's end shows it.</summary>
internal sealed partial class KitTrial
{
    // Beside other work on the PC it takes long.
    private const double LongestSearch = 120;

    private async Task AChosenQuest()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("chosen"));
        int week = game.Week;
        game.Go(Goes.Quests);
        await Settle(20);
        QuestsPage page = All<QuestsPage>().Single();
        Must(Plan().Squad.Count > 0, "the company has somebody to call back");
        await Click(Middle(Within<WordButton>()[0]));
        Must(Plan().Squad.Count == 0, "Call Back empties the squad", Plan().Squad.Count);

        await ASideQuest(game, page);

        NoticeCard other = Within<NoticeCard>().First(card => card.Id != Plan().Quest && page.GetGlobalRect().Grow(-60).HasPoint(Middle(card)));
        Id<Quest>? chosen = other.Id;
        await Click(Middle(other));
        Must(Plan().Quest == chosen && Within<SquadPage>().Count == 1, "one press on a notice opens its squad");
        Stopwatch clock = Stopwatch.StartNew();
        while (Within<WordButton>()[0].IsWorking && clock.Elapsed.TotalSeconds < LongestSearch) await Settle(1);
        GD.Print($"the best squad was found after {clock.Elapsed.TotalSeconds:0.0} s");
        await Click(Middle(Within<WordButton>()[0]));
        Must(game.Reading!.IsSquadReady(), "Auto-Pick fills the squad", Plan().Squad.Count);
        // Clear, Auto-Pick, Send.
        await Click(Middle(Within<WordButton>()[2]));
        Must(Within<BoardPage>().Count == 1, "Send goes back to the board");
        for (int press = 0; press < 5 && !open.IsGroundOnTop; press++) await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "Escape leads from the board to the fort");

        await SkipAll(await Leaves(ground));
        for (int press = 0; press < LongestWait && !open.IsGroundOnTop; press++) await Key(Godot.Key.Escape);
        await Settle();
        Must(game.Week == week + 1, "the chosen quest is over, a week later", game.Week);
        game.Leave();
        ground.QueueFree();
        await Settle();

        Plan Plan() => game.Reading!.PlanNow();
        List<T> Within<T>() where T : Control => [.. page.FindChildren("*", owned: false).OfType<T>().Where(one => one.IsVisibleInTree() && !one.IsQueuedForDeletion())];
    }
}
