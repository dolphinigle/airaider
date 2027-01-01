using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Game.Board;
using Misfits.Game.Kit;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>A side quest's note on every paper there is, in all its states: <c>--kit=sides</c>.</summary>
internal static class SidePapers
{
    private const int Across = 5;

    public static Control Of(KitTools kit)
    {
        Reading game = SomeCompany.Of("quest");
        Seq<SideQuestView> notes = game.SideQuestNotes();
        Seq<LootView> loot = game.QuestBoardView().Notices.SelectMany(notice => notice.Loot).Take(2).ToSeq();
        Control page = new();
        page.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        page.AddChild(new ColorRect { Color = Colours.Dark, Size = new(1920, 1080) });
        AskedBy?[] clients = [null, .. game.Defs<Faction>().Select(faction => new AskedBy(faction.Key, game.NameOf(faction.Country), faction.Cloth))];
        SideState[] states = [SideState.Ready, SideState.Lacking, SideState.Promised];
        foreach ((int at, AskedBy? client) in clients.Index())
        {
            SideNote note = new(kit, _ => { }) { Position = new(90 + at % Across * 350, 120 + at / Across * 400) };
            page.AddChild(note);
            note.Show(notes[at % notes.Count] with
            {
                Client = client,
                State = states[at % states.Length],
                IsNew = at % 2 == 0,
                Favour = client is null ? [] : [new(client.Faction, Amount.Of(2))],
                Loot = at % 2 == 1 ? loot : [],
            }, "the keeper of the weighing stones");
        }
        return page;
    }
}
