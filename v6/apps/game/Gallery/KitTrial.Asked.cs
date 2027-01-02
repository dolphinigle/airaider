using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Asked;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Fort.Page.Tree;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Kit.Layers;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>Asking what something is: on somebody's own page, and inside a popup.</summary>
internal sealed partial class KitTrial
{
    private const float LowestWindow = 1080;

    private async Task Asking(OpenGame game)
    {
        game.OpenPerson(game.Reading!.Roster()[0].Unit);
        await Settle(40);
        OwnPaper.Spot[] spots = [.. All<OwnPaper.Spot>()];
        Must(spots.Length > 5, "what somebody is can be pressed on their page", spots.Length);
        // The first is their people, and a human has nothing of it; then come the attributes.
        await Click(Middle(spots[1]));
        await Settle(20);
        Must(All<ThingPopup>().Count() == 1, "a press on it opens its popup");
        FactRow[] facts = [.. All<FactRow>().Where(row => row.IsVisibleInTree())];
        await Click(Middle(facts.First(fact => fact.MouseFilter == Control.MouseFilterEnum.Stop)));
        await Settle(40);
        Must(All<ThingPopup>().Count() == 1 && All<FactRow>().All(fact => !facts.Contains(fact)), "what is pressed inside it opens in its place");
        await Key(Godot.Key.Escape);
        Must(!All<ThingPopup>().Any() && All<PersonPopup>().Any(), "Escape closes all of it, and the person is still there");
        Seq<PersonView> people = game.Reading!.Roster();
        await Click(Middle(All<PersonPopup>().Single().GetChildren().OfType<WordButton>().Single()));
        await Settle(40);
        PersonPage page = All<PersonPage>().Single();
        Must(!All<PersonPopup>().Any() && page.Page?.Who.Unit == people[0].Unit, "its button leads to their own page");
        await Key(Godot.Key.Right);
        await Settle(20);
        Must(page.Page?.Who.Unit == people[1].Unit, "an arrow key turns to the next", page.Page?.Who.Name);
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "and Escape leads back");

        IEnumerable<T> All<T>() where T : Node => open.FindChildren("*", owned: false).OfType<T>();
    }

    /// <summary>An upgrade is pressed: its sheet comes up, another changes it, Escape lets it sink. Then to the building tree and back.</summary>
    private async Task PressingAnUpgrade(OpenGame game)
    {
        Reading now = game.Reading!;
        Key<BuildingKind> building = now.Buildings().First(one => now.UpgradesView(one.Kind).All().Count(upgrade => upgrade.Sort is not (UpgradeSort.Seat or UpgradeSort.Tier)) > 1).Kind;
        game.Inside(building);
        await Settle(40);
        InsidePage page = open.FindChildren("*", owned: false).OfType<InsidePage>().Last();
        page.Open(InsidePage.Part.Upgrades);
        await Settle(40);
        UpgradesSheet sheet = (UpgradesSheet)page.Sheet!;
        await Click(Middle(sheet.Tiles[0]));
        await Settle(30);
        UpgradeOpened? opened = page.Opened;
        Must(opened is not null && opened.GetGlobalRect().End.Y <= page.GetGlobalRect().End.Y + 1, "a press on an upgrade opens its sheet from below, and buys nothing", opened?.GetGlobalRect());
        await Click(Middle(sheet.Tiles[1]));
        await Settle(20);
        Must(page.Opened == opened && sheet.Tiles.Count(tile => tile.IsPicked) == 1 && sheet.Tiles[1].IsPicked, "another one changes what is on the sheet");
        await Key(Godot.Key.Escape);
        await Settle(20);
        Must(page.Opened is null && !open.IsGroundOnTop, "Escape lets the sheet sink, and the building stays");

        await Click(Middle(page.ToTree));
        await Settle(40);
        FortPage fort = open.GetTree().Root.FindChildren("*", owned: false).OfType<FortPage>().First();
        Must(open.IsGroundOnTop && fort.Tree.Visible, "its button leads to the building tree");
        await Key(Godot.Key.Escape);
        await Settle(40);
        Must(!fort.Tree.Visible && open.FindChildren("*", owned: false).OfType<InsidePage>().Any(one => one.View?.Building == building), "and back from there to the building");
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "then to the fort");

        // Whatever it has to tell of a building is whole on the page.
        fort.ShowTree();
        foreach (SignView sign in now.BuildView().Families.SelectMany(family => family.Signs))
        {
            fort.Tree.Pick(sign.Building);
            await Settle(4);
            TreePanel told = fort.Tree.Panel!;
            // This window is higher than most: what counts is the lowest one the game is made for.
            Vector2 least = told.GetCombinedMinimumSize();
            Must(least.Y <= LowestWindow - TopBar.High && told.Size.X <= BuildingTree.PanelWide + 1, "the details in the tree fit", (sign.Building, least, told.Size));
        }

        // The tree is the list of all buildings: one that stands opens from it (point 4447).
        fort.ShowTree(now.BuildView().Families.SelectMany(family => family.Signs).First(sign => sign.State == SignState.Built).Building);
        await Settle(40);
        await Click(Middle((WordButton)fort.Tree.FindChildren("*", owned: false).Last(node => node is WordButton)));
        await Settle(40);
        Must(!open.IsGroundOnTop && open.FindChildren("*", owned: false).OfType<InsidePage>().Any(), "Look inside in the tree opens the building's page");
        await Key(Godot.Key.Escape);
        await Settle(40);
        Must(open.IsGroundOnTop && fort.Tree.Visible, "and from there one is in the tree again");
        await Key(Godot.Key.Escape);
        await Settle(20);
        Must(open.IsGroundOnTop && !fort.Tree.Visible, "then on the fort");
    }
}
