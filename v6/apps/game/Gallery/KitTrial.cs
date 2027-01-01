using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.AllJobs;
using Misfits.Game.Fort.Page.Build;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Screens;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>Presses, drags, scrolls and types as a player would, and says what didn't answer as it should: <c>-- --try</c>, by tools/try.sh.</summary>
internal sealed class KitTrial(Node on, KitTools kit, OpenThings open)
{
    private readonly List<string> _faults = [];

    public static async void Run(Node on, KitTools kit, OpenThings open)
    {
        KitTrial trial = new(on, kit, open);
        try { await trial.All(); }
        catch (Exception broken) { trial._faults.Add(broken.ToString()); }
        foreach (string fault in trial._faults) GD.Print("FAULT: " + fault);
        GD.Print(trial._faults.Count == 0 ? "The Kit answers as it should." : $"{trial._faults.Count} faults.");
        on.GetTree().Quit(trial._faults.Count == 0 ? 0 : 1);
    }

    private async Task All()
    {
        await Buttons();
        await Lists();
        await Tooltips();
        await SavingAndLoading();
        await PopupGoesBack();
        await AGame();
    }

    /// <summary>A company is founded, plays some weeks with the board, is left, and is there again as it was.</summary>
    private async Task AGame()
    {
        const int Weeks = 3, Longest = 1200;
        string folder = Path.Combine(Path.GetTempPath(), "misfits-kit-game");
        if (Directory.Exists(folder)) Directory.Delete(folder, recursive: true);
        Saves saves = new(Path.Combine(folder, "saves"));
        (Control ground, OpenGame game) = await Opened();
        await MovingPeople((FortPage)ground.FindChildren("*", owned: false).First(node => node is FortPage), game);
        await Building((FortPage)ground.FindChildren("*", owned: false).First(node => node is FortPage), game);
        await AllJobs((FortPage)ground.FindChildren("*", owned: false).First(node => node is FortPage), game);
        WoodenBoard board = (WoodenBoard)ground.FindChildren("*", owned: false).First(node => node is WoodenBoard);
        for (int week = 1; week <= Weeks; week++)
        {
            await Click(Middle(board));
            for (int frame = 0; frame < Longest && game.Week == week; frame++) await on.ToSignal(on.GetTree(), SceneTree.SignalName.ProcessFrame);
            Must(game.Week == week + 1, "the board ends the week", game.Week);
        }
        Close();
        (ground, game) = await Opened();
        Must(game.Week == Weeks + 1, "the game goes on where it was left", game.Week);
        Close();

        async Task<(Control, OpenGame)> Opened()
        {
            Control under = new();
            under.SetAnchorsPreset(Control.LayoutPreset.FullRect);
            // The pages lie over it, as in the game.
            open.GetChild(0).AddChild(under);
            Toasts toasts = new();
            under.AddChild(toasts);
            OpenGame opened = new(kit, open, toasts, under, saves, folder);
            under.AddChild(opened);
            opened.GoOn();
            await Settle();
            return (under, opened);
        }

        void Close()
        {
            game.Leave();
            ground.QueueFree();
        }
    }

    /// <summary>Somebody gets a job by a drag, loses it by presses, can't work at the gate, and Escape lets them go home.</summary>
    private async Task MovingPeople(FortPage page, OpenGame game)
    {
        Reading now = game.Reading!;
        Key<BuildingKind> yard = new("work-yard");
        FortRoom room = page.Stage.Layout!.Rooms.First(one => one.Room.Building == yard), gate = page.Stage.Layout!.Rooms.First(one => one.Room.Building == new Key<BuildingKind>("gate"));
        Id<Unit> who = page.Stage.Layout!.People.Select(person => person.Who.Unit).First(unit => now.PlaceFor(unit, yard).Does is not null);
        Vector2 In(FortRoom one) => page.Stage.OnPage(one.Frame).GetCenter();
        Vector2 Of(Id<Unit> unit) => page.Stage.PlaceOf(unit) is var (feet, centimetre) ? feet - new Vector2(0, 80 * centimetre) : default;

        await Drag(Of(who), In(room));
        Must(page.Hand!.Says is { Does: not null } says && Equals(says.Place, yard), "the work yard takes them", page.Hand.Says);
        Must(page.Jobs.Visible && !page.Stage.HasPeople, "while somebody is held the Jobs layer is there");
        await Hold(In(room), false);
        await Settle(90);
        Must(now.PersonView(who).Place == yard, "let go over a room they work there", now.PersonView(who).Place);
        Must(!page.Jobs.Visible && page.Stage.HasPeople && page.Hand.Holds is null, "then the fort is as it was");

        await Drag(Of(who), In(gate));
        Must(page.Hand.Says?.Welcome == Welcome.Refused, "the gate has no job for them", page.Hand.Says);
        await Hold(In(gate), false);
        await Settle(60);
        Must(now.PersonView(who).Place == yard, "refused they go back", now.PersonView(who).Place);

        await Click(Of(who));
        Must(page.Hand.Holds?.Unit == who, "a press picks up as well", page.Hand.Holds);
        await Key(Godot.Key.Escape);
        await Settle(60);
        Must(page.Hand.Holds is null && open.IsGroundOnTop && now.PersonView(who).Place == yard, "Escape puts them back and opens nothing");
        await Click(Of(who));
        await Click(page.Tray.Row.GetCenter());
        await Settle(90);
        Must(now.PersonView(who).Place is null, "put down on the row of cards they have no job", now.PersonView(who).Place);
    }

    /// <summary>A place is opened, a building picked in the tree and put there; its box opens. Then a room is pressed in the Jobs layer, and Escape goes back step by step.</summary>
    private async Task Building(FortPage page, OpenGame game)
    {
        await Key(Godot.Key.Escape);
        Must(!open.IsGroundOnTop, "Escape on the plain fort opens the menu");
        await Key(Godot.Key.Escape);
        page.Switch(Goes.Build);
        await Settle(60);
        int places = game.Reading!.OpenPlaces().Count;
        await Click(On(page.Build.Marks.First(mark => mark.Kind == PlaceKind.Opening && Clear(mark.Where)).Where));
        await Settle(60);
        Must(game.Reading!.OpenPlaces().Count == places + 1, "a press opens a place", game.Reading!.OpenPlaces().Count);

        page.ShowTree();
        await Settle();
        Key<BuildingKind> wanted = game.Reading!.BuildView().Families.SelectMany(family => family.Signs).First(sign => sign.State == SignState.CanBuild && sign.Tier is null).Building;
        page.Tree.Pick(wanted);
        await Settle();
        await Click(Middle((WordButton)page.Tree.FindChildren("*", owned: false).Last(node => node is WordButton)));
        await Settle(20);
        Must(!page.Tree.Visible && page.Build.Marks.Any(mark => mark.Kind == PlaceKind.Free), "the tree puts the sign in hand, and places turn green");
        await Click(On(page.Build.Marks.First(mark => mark.Kind == PlaceKind.Free && Clear(mark.Where)).Where));
        await Settle(60);
        Must(game.Reading!.Standing(wanted) is not null && !open.IsGroundOnTop, "pressed on green it is built, and its box opens", wanted);
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "Escape closes the box");
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop && !page.Build.Visible, "and then the layer");

        page.Switch(Goes.JobsLayer);
        await Settle(20);
        FortRoom yard = page.Stage.Layout!.Rooms.First(one => one.Room.Building == new Key<BuildingKind>("work-yard"));
        await Click(page.Stage.OnPage(yard.Frame).Position + new Vector2(20, 60));
        Must(page.Jobs.Picked == yard.Room.Building, "a room that is pressed is told about", page.Jobs.Picked);
        await Key(Godot.Key.Escape);
        Must(page.Jobs is { Picked: null, Visible: true }, "Escape lets go of the room");
        await Key(Godot.Key.Escape);
        Must(!page.Jobs.Visible && open.IsGroundOnTop, "and then closes the layer");

        Vector2 On(Spot where) => page.Stage.OnPage(FortLayout.FrameOf(where)).GetCenter();
        bool Clear(Spot where) => page.FreeForFort.Grow(-20).HasPoint(page.Stage.OnPage(FortLayout.FrameOf(where)).GetCenter());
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

    private async Task Drag(Vector2 from, Vector2 to)
    {
        await Point(from);
        await Settle();
        await Hold(from, true);
        for (int step = 1; step <= 8; step++) await Point(from.Lerp(to, step / 8f));
        await Settle(20);
    }

    private async Task Buttons()
    {
        int pressed = 0;
        WordButton button = new(kit, Line.Of("menu/save"), () => pressed++);
        WordButton other = new(kit, Line.Of("menu/load"), () => { });
        VBoxContainer both = new();
        both.AddChild(button);
        both.AddChild(other);
        open.Open(both, Layer.Dialog, other);
        await Settle();
        await Click(Middle(button));
        Must(pressed == 1, "a click presses once", pressed);
        await Point(Middle(button));
        await Hold(Middle(button), true);
        await Hold(Middle(button) + new Vector2(0, 400), false);
        Must(pressed == 1, "let go outside, it isn't pressed", pressed);
        button.WhyNot = [Line.Of("menu/only-from-the-fort")];
        await Click(Middle(button));
        Must(pressed == 1, "what isn't possible isn't done", pressed);
        button.WhyNot = [];
        button.IsWorking = true;
        await Click(Middle(button));
        Must(pressed == 1, "while it works a second press does nothing", pressed);
        button.IsWorking = false;
        button.GrabFocus();
        await Key(Godot.Key.Enter);
        Must(pressed == 2, "Enter presses what the keys stand on", pressed);

        // A box on top: its harmless answer has the keys, and Escape gives everything back.
        bool isDone = false;
        Dialog.Ask(kit, open, new(Line.Of("menu/to-title-asks"), Line.Of("menu/to-title-says"), Line.Of("menu/to-title")) { Stays = Line.Of("menu/stay") }, () => isDone = true);
        await Settle();
        await Key(Godot.Key.Enter);
        Must(!isDone && !open.IsGroundOnTop, "Enter gives the harmless answer");
        Must(button.HasFocus(), "the keys stand again where they stood");
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "Escape closes the top one");
        bool isAsked = false;
        void Asked() => isAsked = true;
        open.EscapeOnGround += Asked;
        await Key(Godot.Key.Escape);
        open.EscapeOnGround -= Asked;
        open.CloseAll();
        Must(isAsked, "Escape on the ground asks for the menu");
    }

    private async Task Lists()
    {
        int made = 0;
        Dictionary<Control, int> holds = [];
        ScrollList list = new(kit, 50, () => { made++; return new Control(); }, (row, at) => holds[row] = at, Line.Of("saves/none")) { CustomMinimumSize = new(400, 500) };
        open.Open(list, Layer.Dialog);
        await Settle();
        list.Show(1000);
        await Settle();
        Must(made < 15, "a thousand rows need only those in sight", made);
        await Wheel(list.GetGlobalRect().GetCenter(), 200);
        float place = list.Place;
        Must(place > 0, "the wheel scrolls", place);
        Must(holds.Where(row => row.Key.Visible).All(row => Math.Abs(row.Key.Position.Y - (row.Value * 62 - place)) < 1), "each row stands where its number says");
        Must(made < 15, "scrolling makes no new rows", made);
        list.Show(1000);
        Must(list.Place == place, "it keeps its place when it is filled anew", list.Place);
        list.Reveal(999);
        Must(holds.ContainsValue(999), "the last one can be reached");
        list.Show(3);
        Must(list.Place == 0, "a list that got short starts at its top", list.Place);
        open.CloseAll();
    }

    private async Task Tooltips()
    {
        SignButton corner = new(kit, "cross", Line.Of("kit/close"), () => { });
        Control page = new();
        page.AddChild(corner);
        open.Open(page, Layer.Page);
        await Settle();
        corner.Position = page.Size - new Vector2(50, 50);
        await Settle();
        await Point(Middle(corner));
        await Settle();
        Sheet? tip = kit.Tips.GetChildren().OfType<Sheet>().FirstOrDefault(sheet => !sheet.IsQueuedForDeletion());
        Must(tip is not null, "an icon says its name");
        if (tip is not null) Must(page.GetViewportRect().Encloses(tip.GetGlobalRect()), "the tooltip stays on the screen", tip.GetGlobalRect());
        open.CloseAll();
        await Settle();
        Must(!kit.Tips.GetChildren().OfType<Sheet>().Any(), "it goes with what it belongs to");
    }

    private async Task SavingAndLoading()
    {
        string? written = null;
        FoundSave? loaded = null;
        Saves folder = SomeSaves.Written();
        SaveBoxes boxes = new(kit, open, folder, save => loaded = save, TimeProvider.System);
        boxes.OpenSave("The Iron Larks", name => written = name);
        await Settle();
        await Type("Snow");
        await Key(Godot.Key.Enter);
        Must(written == "Snow" && open.IsGroundOnTop, "a new name is written at once", written);

        boxes.OpenSave("The Iron Larks", name => written = name);
        await Settle();
        await Type("Before the dragon");
        await Key(Godot.Key.Enter);
        Must(written == "Snow", "over an old one it asks first", written);
        await Click(Middle(Deeds()[^1]));
        Must(written == "Before the dragon" && open.IsGroundOnTop, "then it writes over it", written);

        boxes.OpenLoad(isInGame: true);
        await Settle();
        await Click(Middle(Deeds()[0]));
        Must(loaded is null, "in a game, Load asks first");
        await Click(Middle(Deeds()[^1]));
        Must(loaded?.About?.Week == 14, "then it loads the newest", loaded);
        open.CloseAll();

        int before = folder.All().Count;
        boxes.OpenLoad(isInGame: false);
        await Settle();
        SignButton bin = All<SignButton>().First(button => button.GetParent() is HBoxContainer && button.MouseFilter == Control.MouseFilterEnum.Stop);
        await Click(Middle(bin));
        Must(folder.All().Count == before, "Delete asks first");
        await Click(Middle(Deeds()[^1]));
        Must(folder.All().Count == before - 1, "then it deletes one", folder.All().Count);
        open.CloseAll();
    }

    private async Task PopupGoesBack()
    {
        PopupOf One(Line name) => new("popups/trait", name, Line.Of("menu/title"));
        ThingPopup popup = ThingPopup.Open(kit, open, One(Line.Of("menu/save")));
        popup.Show(One(Line.Of("menu/load")));
        await Settle();
        Must(All<SignButton>().Count == 2, "a thing opened in a popup has the way back", All<SignButton>().Count);
        await Click(Middle(All<SignButton>()[^1]));
        Must(All<SignButton>().Count == 1 && !open.IsGroundOnTop, "Back shows the first one again");
        await Key(Godot.Key.Escape);
        Must(open.IsGroundOnTop, "Escape closes all of it");
    }

    private void Must(bool isSo, string what, object? found = null)
    {
        if (!isSo) _faults.Add(found is null ? what : $"{what} (found: {found})");
    }

    private List<T> All<T>() where T : Control => [.. open.FindChildren("*", owned: false).OfType<T>().Where(one => one.IsVisibleInTree() && !one.IsQueuedForDeletion())];
    // The answers of a question come last, behind the buttons of the box it lies on.
    private List<WordButton> Deeds() => All<WordButton>();
    private static Vector2 Middle(Control of) => of.GetGlobalRect().GetCenter();

    private async Task Settle(int frames = 4)
    {
        for (int frame = 0; frame < frames; frame++) await on.ToSignal(on.GetTree(), SceneTree.SignalName.ProcessFrame);
    }

    private async Task Point(Vector2 at) => await Push(new InputEventMouseMotion { Position = at, GlobalPosition = at });

    private async Task Click(Vector2 at)
    {
        await Point(at);
        await Hold(at, true);
        await Hold(at, false);
        await Settle();
    }

    private async Task Hold(Vector2 at, bool isDown) => await Push(new InputEventMouseButton { Position = at, GlobalPosition = at, ButtonIndex = MouseButton.Left, Pressed = isDown, ButtonMask = isDown ? MouseButtonMask.Left : 0 });

    private async Task Wheel(Vector2 at, int turns)
    {
        await Point(at);
        for (int turn = 0; turn < turns; turn++) on.GetViewport().PushInput(new InputEventMouseButton { Position = at, GlobalPosition = at, ButtonIndex = MouseButton.WheelDown, Pressed = true, Factor = 1 }, inLocalCoords: true);
        await Settle();
    }

    private async Task Key(Key key)
    {
        await Push(new InputEventKey { Keycode = key, PhysicalKeycode = key, Pressed = true });
        await Push(new InputEventKey { Keycode = key, PhysicalKeycode = key, Pressed = false });
        await Settle();
    }

    private async Task Type(string text)
    {
        foreach (char letter in text) on.GetViewport().PushInput(new InputEventKey { Unicode = letter, Pressed = true });
        await Settle();
    }

    private async Task Push(InputEvent happens)
    {
        on.GetViewport().PushInput(happens, inLocalCoords: true);
        await Settle(1);
    }
}
