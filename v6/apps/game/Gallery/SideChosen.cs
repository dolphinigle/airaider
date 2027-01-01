using Godot;
using Misfits.Game.Board;
using Misfits.Game.Fort.Page;
using Misfits.Game.Screens;
using Misfits.Trade;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>A side quest by presses alone: its drawer comes in, who was promised stays at home, somebody else goes, and Escape closes it.</summary>
internal sealed partial class KitTrial
{
    private async Task ASideQuest(OpenGame game, QuestsPage page)
    {
        SideQuestView wanted = game.Reading!.SideQuestNotes().First(one => one is { Wants: WantView.Merc or WantView.Captive, State: SideState.Promised or SideState.Ready });
        SideNote note = Within<SideNote>().First(one => one.Id == wanted.Id);
        await Click(Middle(note));
        await Settle(40);
        Must(Within<SideDrawer>().Count == 1 && note.IsPicked, "a press on a side quest's note opens its drawer");
        if (wanted.State == SideState.Promised)
        {
            await Click(Middle(Within<UnitCard>()[0]));
            await Settle(20);
            Must(!IsPromised() && Within<SideDrawer>().Count == 1, "who was promised stays at home, and the drawer stays open");
        }
        await Click(Middle(Within<UnitCard>()[0]));
        await Settle(40);
        Must(IsPromised() && Within<SideDrawer>().Count == 0, "a press on somebody sends them and closes it");
        await Click(Middle(note));
        await Settle(40);
        await Key(Godot.Key.Escape);
        await Settle(40);
        Must(Within<SideDrawer>().Count == 0 && page.IsVisibleInTree(), "Escape closes the drawer, and the board stays");

        bool IsPromised() => game.Reading!.SideQuest(wanted.Id)!.IsPromised;
        List<T> Within<T>() where T : Control => [.. page.FindChildren("*", owned: false).OfType<T>().Where(one => one.IsVisibleInTree() && !one.IsQueuedForDeletion())];
    }
}
