using Godot;
using Misfits.Core;
using Misfits.Factions;
using Misfits.Game.Fort.Page.Envoys;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>The Embassy: its factions are opened and closed, and its wagons go to them.</summary>
internal sealed partial class KitTrial
{
    private static readonly Key<Faction> Jarldom = new("northern-jarldom"), Horde = new("orc-horde");

    private async Task Embassy()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("envoys", of: "envoys"));
        game.Go(Goes.Embassy);
        await Until(() => Top<InsidePage>()?.Sheet is EmbassySheet { Grid.Visible: true });
        await Settle(60);
        InsidePage page = Top<InsidePage>()!;
        EmbassySheet sheet = (EmbassySheet)page.Sheet!;
        Pennants pennants = page.Embassy!.Pennants;
        int sent = Wagons(Jarldom);

        int empty = page.View!.Embassy!.Wagons.Tiles.First(tile => tile.Brush is null).Number;
        await Drag(sheet.Grid.MiddleOf(empty), Middle(pennants.Of(Jarldom)));
        await Hold(Middle(pennants.Of(Jarldom)), false);
        await Settle(20);
        Must(Wagons(Jarldom) == sent + 1, "a wagon let go over a pennant goes to them", Wagons(Jarldom));
        Must(sheet.Open is null, "and no faction is opened by it");

        await Click(Middle(pennants.Of(Horde)));
        await Settle(20);
        Must(sheet.Open == Horde && !pennants.Of(Horde).Visible, "a pennant pressed unfurls");
        await Click(sheet.GlobalPosition - new Vector2(300, -300));
        await Settle();
        Must(page.Embassy.Scene.Bubble is { Visible: true }, "a click into the room finishes the greeting");
        int horde = Wagons(Horde);
        await Click(sheet.Grid.MiddleOf(0));
        await Settle(20);
        Must(Wagons(Horde) == horde + 1, "a wagon pressed goes to the faction that is open", Wagons(Horde));
        await Click(Middle(In<FactionPart, SignButton>()[0]));
        await Settle(20);
        Must(Wagons(Horde) == horde, "minus takes one from them", Wagons(Horde));

        HostView envoy = page.View!.Embassy!.Factions.First(one => one.Key == Horde).Envoy;
        await Click(Middle(In<EmbassyRoom, WordButton>()[^1]));
        await Settle(20);
        Must(page.View!.Embassy!.Factions.First(one => one.Key == Horde).Envoy != envoy && page.Embassy.Scene.Visible, "another envoy comes for the one who is dismissed");

        await Key(Godot.Key.Escape);
        await Settle(20);
        Must(sheet.Open is null && !page.Embassy.Scene.Visible && Top<InsidePage>() == page, "Escape leads back into the room, not out of the building");
        page.OpenFaction(Jarldom);
        page.Open(InsidePage.Part.Upgrades);
        await Settle(20);
        Must(!page.Embassy.Scene.Visible, "beside the upgrades nobody is received");
        await Click(Middle(pennants.Of(Horde)));
        await Settle(40);
        Must(page.Sheet is EmbassySheet { Open: { } wanted } && wanted == Horde, "a pennant pressed there leads to the wagons and opens");
        open.CloseAll();
        game.Leave();
        ground.QueueFree();
        await Settle();

        int Wagons(Key<Faction> faction) => page.View!.Embassy!.Factions.First(one => one.Key == faction).Wagons;
    }
}
