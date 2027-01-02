using Godot;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Playback;
using Misfits.Game.Screens;
using Misfits.Game.WeekEnd;
using Misfits.Session;

namespace Misfits.Game.Gallery;

internal sealed partial class KitTrial
{
    private const int LongestWait = 2400;
    private const float HeadWide = 75;

    /// <summary>The same week, its quest watched to the end, skipped, and closed in the middle and skipped the next time: the company is the same after all three.</summary>
    private async Task AQuest()
    {
        string watched = await EndOf("watched", async player =>
        {
            await Key(Godot.Key.Escape);
            int stands = player.At;
            await Settle(30);
            Must(player.At == stands && All<PaceButton>().Any(button => button.IsLit), "Escape lets the quest stand still");
            await Key(Godot.Key.Escape);
            await RightClick(Middle(All<MercCard>()[0]));
            await Settle(20);
            Must(All<PersonPopup>().Any() && player.At == stands && All<PaceButton>().Any(button => button.IsLit), "a right-click on one of the squad opens their page, and the quest waits");
            await Key(Godot.Key.Escape);
            await Settle(20);
            Must(!All<PersonPopup>().Any(), "Escape closes it, and the quest goes on");
            await Click(Middle(All<PaceButton>()[Pace.Speeds.Count]));
            HashSet<int> seen = [];
            (int lines, float beside, bool isOverAFoe) = (0, 0, false);
            for (int frame = 0; frame < LongestWait && player.At < player.Parts - 1; frame++)
            {
                seen.Add(player.At);
                if (player.FindChildren("*", owned: false).OfType<Scene>().LastOrDefault()?.Saying is { } speaks) (lines, beside, isOverAFoe) = (lines + 1, Math.Max(beside, speaks.Beside), isOverAFoe || speaks.IsOverAFoe);
                // Whoever presses reads fast; a fight has nothing to read, and goes by its button.
                await Key(Godot.Key.Space);
                if (frame % 3 == 0 && All<PaceButton>() is { Count: > 2 } buttons) await Click(Middle(buttons[0]));
            }
            Must(seen.Count == player.Parts - 1, "every part of the quest was watched", seen.Count);
            Must(lines > 0 && beside < HeadWide, "the tail of what is said ends at whoever says it", (lines, beside));
            Must(!isOverAFoe, "and no bubble lies over an enemy");
        });
        string skipped = await EndOf("skipped", SkipAll);
        string closed = await EndOf("closed", SkipAll, closesFirst: true);
        Must(watched == skipped, "a skipped quest ends as a watched one");
        Must(closed == skipped, "a quest that was closed in the middle ends the same the next time");
    }

    private async Task SkipAll(QuestPlayer player)
    {
        await Settle(20);
        await Click(Middle(All<PaceButton>()[^1]));
        Must(player.At == player.Parts - 1, "Skip quest goes straight home", player.At);
    }

    /// <returns>A folder of its own, with the company "quest" in it.</returns>
    private static string SavedIn(string name, string of = "quest")
    {
        string folder = Path.Combine(Path.GetTempPath(), "misfits-kit-quest", name), company = Path.Combine(folder, "saves", of);
        if (Directory.Exists(folder)) Directory.Delete(folder, recursive: true);
        Directory.CreateDirectory(company);
        File.Copy(SomeCompany.SaveOf(of), Path.Combine(company, "now.save"));
        return folder;
    }

    /// <summary>The fort's board asks "End the week?", and the board on that page ends it.</summary>
    private async Task EndsTheWeek(WoodenBoard board)
    {
        await Click(Middle(board));
        await Settle(20);
        await Click(Middle(((Control)open.FindChildren("*", owned: false).Last(node => node is EndWeekPage)).FindChildren("*", owned: false).OfType<WoodenBoard>().First()));
    }

    /// <summary>The board ends the week, and the quest begins.</summary>
    private async Task<QuestPlayer> Leaves(Control ground)
    {
        await EndsTheWeek((WoodenBoard)ground.FindChildren("*", owned: false).First(node => node is WoodenBoard));
        for (int frame = 0; frame < LongestWait && All<QuestPlayer>().Count == 0; frame++) await on.ToSignal(on.GetTree(), SceneTree.SignalName.ProcessFrame);
        return All<QuestPlayer>().Single();
    }

    /// <returns>The company after the week, as it would be saved.</returns>
    private async Task<string> EndOf(string name, Func<QuestPlayer, Task> watches, bool closesFirst = false)
    {
        string folder = SavedIn(name);
        (Control ground, OpenGame game) = await Opened(folder);
        int week = game.Week;
        QuestPlayer player = await Leaves(ground);
        if (closesFirst)
        {
            await Settle(30);
            Close();
            open.CloseAll();
            await Settle();
            (ground, game) = await Opened(folder);
            Must(game.Week == week, "closed in the middle of a quest the week is still to be played", game.Week);
            player = await Leaves(ground);
        }
        Must(game.Week == week, "while the quest is watched it is still the week before", game.Week);
        await watches(player);
        for (int press = 0; press < LongestWait && !open.IsGroundOnTop; press++) await Key(Godot.Key.Escape);
        await Settle();
        Must(open.IsGroundOnTop && game.Week == week + 1, "from the homecoming one comes back to the fort, a week later", game.Week);
        Close();
        await Settle();
        // A line about the save, one for the desk, then the company itself.
        return File.ReadLines(new Saves(Path.Combine(folder, "saves")).All()[0].Path).ElementAt(2);

        void Close()
        {
            game.Leave();
            ground.QueueFree();
        }
    }
}
