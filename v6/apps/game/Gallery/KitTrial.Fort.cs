using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.AllJobs;
using Misfits.Game.Fort.Page.Goods;
using Misfits.Game.Fort.Page.Inside;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.People;
using Misfits.Game.People.Spirits;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>What is done on the fort and its pages.</summary>
internal sealed partial class KitTrial
{
    /// <summary>A place is opened, a building picked in the tree and put there; its box opens. Then a room is pressed in the Jobs layer, and Escape goes back step by step.</summary>
    private async Task Building(FortPage page, OpenGame game)
    {
        await Key(Godot.Key.Escape);
        Must(!open.IsGroundOnTop, "Escape on the plain fort opens the menu");
        await Key(Godot.Key.Escape);
        page.Switch(Goes.Build);
        await Settle(60);
        int places = game.Reading!.OpenPlaces().Count;
        await Click(PlaceOn(page, page.Build.Marks.First(mark => mark.Kind == PlaceKind.Opening && IsClear(page, mark.Where)).Where));
        await Settle(60);
        Must(game.Reading!.OpenPlaces().Count == places + 1, "a press opens a place", game.Reading!.OpenPlaces().Count);

        await Build(page, game, game.Reading!.BuildView().Families.SelectMany(family => family.Signs).First(sign => sign.State == SignState.CanBuild && sign.Tier is null).Building);
        await ARoomIsDragged(page, game);
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop && !page.Build.Visible, "and then the layer");

        page.Stage.ShowHome();
        page.Switch(Goes.JobsLayer);
        await Settle(60);
        FortRoom yard = page.Stage.Layout!.Rooms.First(one => one.Room.Building == new Key<BuildingKind>("work-yard"));
        await Click(page.Stage.OnPage(yard.Frame) is var lies ? new Vector2(lies.End.X - 20, lies.Position.Y + 60) : default);
        Must(page.Jobs.Picked == yard.Room.Building, "a room that is pressed is told about", page.Jobs.Picked);
        await Key(Godot.Key.Escape);
        Must(page.Jobs is { Picked: null, Visible: true }, "Escape lets go of the room");
        await Key(Godot.Key.Escape);
        Must(!page.Jobs.Visible && open.IsGroundOnTop, "and then closes the layer");
    }

    /// <summary>With the Build layer open: let go beside every green place it goes back, over one it moves there (4385).</summary>
    private async Task ARoomIsDragged(FortPage page, OpenGame game)
    {
        Spot from = page.Build.Marks.First(mark => mark.Kind == PlaceKind.Room && IsClear(page, mark.Where) && game.Reading!.Lifted(mark.Where).Places.Any(place => place.Does is not null && IsClear(page, place.Where))).Where;
        Key<BuildingKind> building = game.Reading!.Lifted(from).Building;
        Vector2 nowhere = new(page.FreeForFort.GetCenter().X, page.FreeForFort.Position.Y + 4);
        await Drag(PlaceOn(page, from), nowhere);
        Must(page.Build.Marks.Any(mark => mark.Kind == PlaceKind.Free), "a room that is dragged says where it can go");
        await Look("a-room-is-dragged");
        await Hold(nowhere, false);
        await Settle(20);
        Must(game.Reading!.BuildingAt(from) is not null && page.Build.Marks.All(mark => mark.Kind != PlaceKind.Free), "let go beside them it stays where it was");
        Spot to = game.Reading!.Lifted(from).Places.First(place => place.Does is not null && IsClear(page, place.Where)).Where;
        await Drag(PlaceOn(page, from), PlaceOn(page, to));
        await Hold(PlaceOn(page, to), false);
        await Until(() => game.Reading!.RoomsOf(building).Contains(to));
        Must(game.Reading!.RoomsOf(building).Contains(to), "let go over a green place it stands there", to);
        await Settle(60);
    }

    /// <summary>With the Build layer open: picked in the tree, and put into the first green place.</summary>
    private async Task Build(FortPage page, OpenGame game, Key<BuildingKind> wanted)
    {
        page.ShowTree();
        await Settle();
        page.Tree.Pick(wanted);
        await Settle();
        await Click(Middle((WordButton)page.Tree.FindChildren("*", owned: false).Last(node => node is WordButton)));
        await Settle(20);
        if (page.Build.Marks.All(mark => mark.Kind != PlaceKind.Free))
        {
            Must(page.Build.SaysNow == "It needs a new place: add one", "where no place is free it says so", page.Build.SaysNow);
            await Look("it-needs-a-place");
            await Click(PlaceOn(page, page.Build.Marks.First(mark => mark.Kind == PlaceKind.Opening && IsClear(page, mark.Where)).Where));
            await Settle(20);
        }
        Must(!page.Tree.Visible && page.Build.Marks.Any(mark => mark.Kind == PlaceKind.Free), "the tree puts the sign in hand, and places turn green");
        await Click(PlaceOn(page, page.Build.Marks.First(mark => mark.Kind == PlaceKind.Free && IsClear(page, mark.Where)).Where));
        await Until(() => game.Reading!.Standing(wanted) is not null);
        Must(game.Reading!.Standing(wanted) is not null && open.IsGroundOnTop, "pressed on green it is built, and is seen coming", wanted);
        await Until(() => !open.IsGroundOnTop);
        Must(!open.IsGroundOnTop, "and then its box opens");
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "Escape closes the box");
    }

    private static Vector2 PlaceOn(FortPage page, Spot where) => page.Stage.OnPage(FortLayout.FrameOf(where)).GetCenter();
    private static bool IsClear(FortPage page, Spot where) => page.FreeForFort.Grow(-20).HasPoint(PlaceOn(page, where));

    /// <summary>A new company can build one thing, and until it stands there is no quest board (D-1103 points 4406, 4417).</summary>
    private async Task TheFirstRoom(FortPage page, OpenGame game)
    {
        game.Go(Goes.Quests);
        await Settle();
        Must(open.IsGroundOnTop, "without a War Room there is no quest board");
        page.Switch(Goes.Build);
        await Settle(60);
        await Build(page, game, new("war-room"));
        await Key(Godot.Key.Escape);
        game.Go(Goes.Quests);
        await Settle();
        Must(!open.IsGroundOnTop, "with one there is");
        await Key(Godot.Key.Escape);
    }

    /// <summary>The Jobs screen: somebody is dragged from the row onto a building's sign and back; then a building is told about, the list takes the page, and Escape undoes each.</summary>
    private async Task AllJobs(FortPage fort, OpenGame game)
    {
        fort.GoTo(Goes.Jobs);
        await Settle(30);
        JobsPage page = (JobsPage)open.FindChildren("*", owned: false).Last(node => node is JobsPage);
        Key<BuildingKind> yard = new("work-yard");
        Id<Unit> who = game.Reading!.Roster().Select(person => person.Unit).First(unit => game.Reading!.PlaceFor(unit, yard).Does is not null && page.Tray.CardOf(unit) is not null);
        await Drag(Middle(page.Tray.CardOf(who)!), Middle(page.SignOf(yard)!));
        Must(page.Hand.Says is { Does: not null } says && Equals(says.Place, yard), "a sign says what it thinks of them", page.Hand.Says);
        await Hold(Middle(page.SignOf(yard)!), false);
        await Settle(90);
        Must(game.Reading!.PersonView(who).Place == yard && page.Hand.Holds is null, "let go over a sign they work there", game.Reading!.PersonView(who).Place);
        Must(page.SeatOf(who) is not null, "and their card is in its row");
        await Drag(Middle(page.SeatOf(who)!), page.Tray.Row.GetCenter());
        await Hold(page.Tray.Row.GetCenter(), false);
        await Settle(90);
        Must(game.Reading!.PersonView(who).Place is null, "dragged from the list to the row they have no job", game.Reading!.PersonView(who).Place);

        await Click(Middle(page.SignOf(yard)!));
        Must(page.Picked == yard, "a press on a sign tells about the building", page.Picked);
        await Key(Godot.Key.Escape);
        Must(page.Picked is null && !open.IsGroundOnTop, "Escape goes back to the list");
        page.Widen();
        await Settle();
        await Key(Godot.Key.Escape);
        Must(!open.IsGroundOnTop, "Escape makes the wide list narrow");
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "and then closes the page");
    }

    /// <summary>The right mouse button on somebody, wherever they are (4369).</summary>
    private async Task MeetingPeople(FortPage fort, OpenGame game)
    {
        open.CloseAll();
        await Settle(20);
        Id<Unit> who = fort.Stage.Layout!.People[0].Who.Unit;
        (Vector2 feet, float centimetre) = fort.Stage.PlaceOf(who)!.Value;
        // Their picture may still be on its way from the disk.
        await Until(() => fort.Stage.PersonAt(feet - new Vector2(0, 80 * centimetre)) is not null);
        await Asked(feet - new Vector2(0, 80 * centimetre), who, "in their room");

        game.Go(Goes.People);
        await Settle(30);
        PersonPaper paper = All<PersonPaper>().First(one => one.Person is not null);
        await Asked(Middle(paper), paper.Person!.Unit, "on a card of the Roster");

        game.Go(Goes.Morale);
        await Settle(30);
        FaceBox face = In<SpiritsPage, FaceBox>()[0];
        await Asked(Middle(face), null, "on a face");
        open.CloseAll();

        async Task Asked(Vector2 at, Id<Unit>? unit, string where)
        {
            bool isPlain = open.IsGroundOnTop;
            await RightClick(at);
            await Settle(20);
            Must(Top<PersonPopup>() is { Page: { } shown } && (unit is null || shown.Who.Unit == unit), $"a right-click {where} opens their page");
            if (Top<PersonPopup>() is null) return;
            await RightClick(Middle(Top<PersonPopup>()!));
            Must(open.FindChildren("*", owned: false).OfType<PersonPopup>().Count() == 1, "and it never lies on itself");
            await Key(Godot.Key.Escape);
            Must(Top<PersonPopup>() is null && open.IsGroundOnTop == isPlain, "closed, everything is as it was");
        }
    }

    /// <summary>A double click on a room of the plain fort: its building from inside. Somebody gets a free place, a tile is painted by pressing, the next building comes, and Escape goes back.</summary>
    private async Task Inside(FortPage fort, OpenGame game)
    {
        Key<BuildingKind> yard = new("work-yard");
        await Settle(20);
        Vector2 wall = fort.Stage.OnPage(fort.Stage.Layout!.Rooms.First(one => one.Room.Building == yard).Frame).Position + new Vector2(20, 60);
        await Click(wall);
        await Settle(20);
        Must(open.IsGroundOnTop, "one click on a room opens nothing");
        await DoubleClick(wall);
        await Settle(30);
        InsidePage page = (InsidePage)open.FindChildren("*", owned: false).Last(node => node is InsidePage);
        Must(page.View?.Building == yard, "a double click opens the room's building", page.View?.Building);

        int people = Working();
        await Click(Middle(page.FindChildren("*", owned: false).OfType<EmptyPlace>().First()));
        await Settle();
        await Click(Middle(page.FindChildren("*", owned: false).OfType<Chooser>().First(one => !one.IsQueuedForDeletion()).FindChildren("*", owned: false).OfType<WorkerCard>().First()));
        await Settle(20);
        Must(Working() == people + 1, "a free place pressed, and somebody in it", Working());

        TilesSheet tiles = (TilesSheet)page.Sheet!;
        int other = page.View!.Tiles!.Brushes.Count - 1;
        tiles.Take(other);
        await Settle();
        await Click(tiles.Grid.GetGlobalRect().Position + new Vector2(60, 60));
        await Settle(20);
        Must(page.View.Tiles.Tiles[0].Brush == other, "the good in hand is painted on a tile", page.View.Tiles.Tiles[0].Brush);
        await Key(Godot.Key.Escape);
        Must(tiles.Brush is null && !open.IsGroundOnTop, "Escape puts the good back");
        page.Open(InsidePage.Part.Upgrades);
        await Settle();
        page.GoTo(page.View.Next);
        await Settle(20);
        Must(page.View.Building != yard && page.Sheet is UpgradesSheet or GateSheet, "the next building comes on the same page", page.View.Building);
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "and Escape goes back to the fort");
        await Goods(fort, game);
        await Roster(game);

        int Working() => page.View!.Seats.Count(seat => seat.Who is not null);
    }

    /// <summary>In the Holiday Room somebody idle is dragged onto a guest, and a press picks the guest up again and another puts them back: each time the two swap.</summary>
    private async Task Vacation()
    {
        // A new company has no such room yet.
        PlayedCompany company = new(kit, "full");
        InsidePage page = new(kit, open, company.Playing, new("holiday-room"), _ => { }, _ => { }, open.CloseTop);
        page.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        open.Open(page, Layer.Page);
        company.Shows(page);
        await Settle(40);
        HolidaySheet sheet = (HolidaySheet)page.Sheet!;
        Id<Unit> waits = page.View!.Holiday!.Idle[0].Who.Unit, rests = page.View.Holiday.Places[0].Guests[0].Who.Unit;
        await Drag(Middle(page.Idlers.CardOf(waits)!), Middle(sheet.CardOf(rests)!));
        Must(page.Hand.Says is { Does: not null } && page.Idlers.Held?.Unit == waits, "a guest's card says that it can be had", page.Hand.Says);
        await Hold(Middle(sheet.CardOf(rests)!), false);
        await Settle(90);
        Must((Guest(), sheet.CardOf(waits) is not null, page.Idlers.CardOf(rests) is not null) == (waits, true, true), "whoever was idle is on vacation, and the other is idle", Guest());
        await Click(Middle(sheet.CardOf(waits)!));
        await Point(Middle(page.Idlers.CardOf(rests)!));
        await Until(() => page.Hand.HasFollowed);
        await Click(Middle(page.Idlers.CardOf(rests)!));
        await Settle(90);
        Must(Guest() == rests && page.Hand.Holds is null, "picked up by a press and put onto somebody idle they swap back", Guest());
        open.CloseTop();

        Id<Unit> Guest() => page.View!.Holiday!.Places[0].Guests[0].Who.Unit;
    }

    /// <summary>Everybody of the company is in the Roster; whoever is pressed stands large beside it, and the way it was left is kept.</summary>
    private async Task Roster(OpenGame game)
    {
        game.Go(Goes.People);
        await Settle(20);
        RosterPage Page() => (RosterPage)open.FindChildren("*", owned: false).Last(node => node is RosterPage);
        Must(Page().List.State.IsCards, "the Roster shows cards at first");
        PersonPaper second = Page().List.FindChildren("*", owned: false).OfType<PersonPaper>().Where(paper => paper.IsVisibleInTree()).ElementAt(1);
        Id<Unit> who = second.Person!.Unit;
        await Click(second.GetGlobalRect().Position + new Vector2(second.Size.X / 2, 14));
        Must(Page().List.Picked?.Unit == who, "whoever is pressed stands large beside the list", Page().List.Picked?.Unit);
        await Click(Middle(Page().List.Bar.RowsButton));
        Must(!Page().List.State.IsCards, "Rows shows rows");
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "Escape goes from the Roster to the fort");
        game.Go(Goes.People);
        await Settle(20);
        Must(!Page().List.State.IsCards, "the Roster opens as it was left");
        await Key(Godot.Key.Escape);
    }

    /// <summary>A good on the bar opens its popup, a good in that its own, with the way back. On the Goods page a filter leaves fewer, a closed group only its heading.</summary>
    private async Task Goods(FortPage fort, OpenGame game)
    {
        await Click(Middle(fort.FindChildren("*", owned: false).OfType<GoodsRow>().First()));
        await Settle();
        await Click(Middle(fort.FindChildren("*", owned: false).OfType<GoodsRow>().Skip(1).First()));
        await Settle(20);
        Must(!open.IsGroundOnTop && Cards() > 0, "a good on the bar opens its popup, with its chain", Cards());
        await Click(Middle(open.FindChildren("*", owned: false).OfType<GoodCard>().Last(card => card.IsVisibleInTree())));
        await Settle(20);
        Must(Cards() > 0, "a good of the chain opens its own", Cards());
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "and Escape closes all of it");

        const float Highest = 1080;
        Misfits.Week.Forecast coming = Misfits.Week.Foreseeing.Forecast(game.Reading!);
        foreach (Stock.Good good in game.Reading!.Defs<Stock.Good>()) Must(GoodPopup.HighOf(kit, game.Reading!.GoodPopup(good.Key, coming)) is var high && high <= Highest, $"the popup of {good.Key} fits on the screen", high);

        game.Go(Goes.Goods);
        await Settle(20);
        GoodsPage page = (GoodsPage)open.FindChildren("*", owned: false).Last(node => node is GoodsPage);
        int all = Cards();
        page.Choose(page.Choice with { ShowsLocked = true });
        await Settle();
        Must(Cards() == page.All, "all goods there are fit on the Goods page", Cards());
        page.Choose(GoodsChoice.All.Turned(1));
        await Settle();
        Must(Cards() > 0 && Cards() <= all, "a filter leaves fewer", Cards());
        page.Close(true);
        await Settle();
        Must(Cards() == 0, "closed groups show no cards", Cards());
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "and Escape goes back to the fort");

        int Cards() => open.FindChildren("*", owned: false).OfType<GoodCard>().Count(card => !card.IsQueuedForDeletion());
    }
}
