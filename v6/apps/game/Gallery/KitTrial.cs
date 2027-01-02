using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.Held;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.Pictures;
using Misfits.Game.Screens;
using Misfits.Game.Sound;
using Misfits.Media;
using Misfits.Session;
using Misfits.Units;
using Misfits.Views;

namespace Misfits.Game.Gallery;

/// <summary>Presses, drags, scrolls and types as a player would, and says what didn't answer as it should: <c>-- --try</c>, by tools/try.sh.</summary>
/// <param name="seen">Takes a picture of what the player sees at each step into this folder: <c>--pictures=</c>, with a screen. Null: none.</param>
internal sealed partial class KitTrial(Node on, KitTools kit, OpenThings open, string? seen)
{
    private readonly List<string> _faults = [];
    private readonly IMediaSource _media = MediaHere.Open(out _);
    private SoundPlayer? _sounds;

    public static async void Run(Node on, KitTools kit, OpenThings open, string? seen)
    {
        KitTrial trial = new(on, kit, open, seen);
        await trial.All();
        foreach (string fault in trial._faults) GD.Print("FAULT: " + fault);
        GD.Print(trial._faults.Count == 0 ? "The Kit answers as it should." : $"{trial._faults.Count} faults.");
        on.GetTree().Quit(trial._faults.Count == 0 ? 0 : 1);
    }

    private async Task All()
    {
        string[] only = OS.GetCmdlineUserArgs();
        Func<Task>[] parts = [Buttons, Lists, Tooltips, SavingAndLoading, Options, PopupGoesBack, Start, AGame, TheFirstMinute, WhatUpgradesOpen, AYoungFort, GoingBack, Goals, Journal, Fortune, Market, Embassy, MailRoom, SomebodyComesBack, ANewTier, Fame, Vacation, AQuest, AChosenQuest];
        // Behind --try the parts that are wanted, or all of them.
        foreach (Func<Task> part in parts.Where(part => !parts.Any(one => only.Contains(one.Method.Name)) || only.Contains(part.Method.Name)))
        {
            try { await part(); }
            catch (Exception broken)
            {
                // The others are tried all the same.
                _faults.Add(broken.ToString());
                open.CloseAll();
                await Settle();
            }
        }
    }

    /// <summary>A company is founded, goes on its first quest, plays some more weeks with the board, is left, and is there again as it was.</summary>
    private async Task AGame()
    {
        const int Weeks = 3;
        string folder = EmptyFolder("misfits-kit-game");
        (Control ground, OpenGame game) = await Opened(folder);
        await BeginsACompany();
        await Look("the-fort-at-first");
        await TheFirstRoom(PageOn(ground), game);
        WoodenBoard board = (WoodenBoard)ground.FindChildren("*", owned: false).First(node => node is WoodenBoard);
        await TheFirstQuest(ground, game);
        await TheSecondWeek(ground, game);
        for (int week = 2; week <= Weeks; week++)
        {
            await EndsTheWeek(board);
            await Until(() => game.Week > week);
            Must(game.Week == week + 1, "the board ends the week", game.Week);
            await Until(() => !open.IsGroundOnTop);
            Must(!open.IsGroundOnTop, "its report lies there");
            await ToTheFort();
        }
        Close();
        (ground, game) = await Opened(folder);
        Must(game.Week == Weeks + 1, "the game goes on where it was left", game.Week);
        Close();

        void Close()
        {
            game.Leave();
            ground.QueueFree();
        }
    }

    /// <summary>In the second week there are a few people and a yard for them to work in.</summary>
    private async Task AYoungFort()
    {
        (Control ground, OpenGame game) = await Opened(SavedIn("young", of: "young"));
        FortPage page = PageOn(ground);
        foreach (Func<FortPage, OpenGame, Task> part in new[] { TakingHoldOfTheFort, MovingPeople, Building, AllJobs, Inside }) await part(page, game);
        await Asking(game);
        await MeetingPeople(page, game);
        await PressingAnUpgrade(game);
        game.Leave();
        ground.QueueFree();
        await Settle();
    }

    /// <summary>On every screen that fills the page the same arrow stands at the same place, and leads back (D-1103 points 4391, 4442).</summary>
    private async Task GoingBack()
    {
        // These are no screens one comes to and goes back from: a menu, a question, and what leads on through the end of a week.
        Goes[] others = [Goes.Menu, Goes.AboutManpower, Goes.EndWeek, Goes.WeekReport];
        const int Least = 14;
        (Control ground, OpenGame game) = await Opened(SavedIn("back", of: "old"));
        int tried = 0;
        foreach (Goes to in Enum.GetValues<Goes>().Except(others))
        {
            game.Go(to);
            await Settle(20);
            if (open.IsGroundOnTop) continue;
            tried++;
            // The newest paper has its own way to the fort, in its print.
            if (All<Paper.NewspaperPage>().Any())
            {
                open.CloseAll();
                await Settle();
                continue;
            }
            // Some are made in parts, and are seen once they are whole.
            await Until(() => All<PageInParts>().LastOrDefault()?.IsWhole != false);
            await Click(WayBack.Place.GetCenter());
            Must(open.IsGroundOnTop, "the arrow at the top left leads back", to);
            open.CloseAll();
            await Settle();
        }
        Must(tried >= Least, "most screens could be opened", tried);
        game.Leave();
        ground.QueueFree();
        await Settle();
    }

    private static FortPage PageOn(Control ground) => (FortPage)ground.FindChildren("*", owned: false).First(node => node is FortPage);

    /// <summary>The game goes on from the last save in the folder, or a company is founded.</summary>
    private async Task<(Control, OpenGame)> Opened(string folder)
    {
        Control under = new();
        under.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        // The pages lie over it, as in the game.
        open.GetChild(0).AddChild(under);
        Toasts toasts = new();
        under.AddChild(toasts);
        OpenGame opened = new(kit, open, toasts, under, new Saves(Path.Combine(folder, "saves")), folder);
        under.AddChild(opened);
        // Nobody listens, but what is heard must not break what is seen.
        if (_sounds is null) on.AddChild(_sounds = new(_media));
        opened.Sounds(_sounds, _media);
        // What opens by itself would lie over what is tried; the goals have their own part.
        opened.SpeaksUp = false;
        opened.GoOn();
        await Settle();
        return (under, opened);
    }

    /// <summary>The middle button moves the fort in every layer, whatever is told about at the side (D-1103 points 4614, 4671).</summary>
    private async Task TakingHoldOfTheFort(FortPage page, OpenGame game)
    {
        foreach (Goes layer in new[] { Goes.Rooms, Goes.DataView, Goes.JobsLayer, Goes.Toggles, Goes.Build })
        {
            page.ShowLayer(layer);
            await Settle(20);
            await MovesTheFort(page, $"{layer}");
        }
        page.Build.Take(game.Reading!.BuildView().Families.SelectMany(family => family.Signs).First(sign => sign.State == SignState.CanBuild).Building);
        await Settle(20);
        await MovesTheFort(page, "with a building in hand");
        page.ShowLayer(Goes.Rooms);
        page.Stage.ShowHome();
        await Settle(20);
    }

    private async Task MovesTheFort(FortPage page, string when)
    {
        const MouseButtonMask Held = MouseButtonMask.Middle;
        Vector2 at = page.FreeForFort.GetCenter(), by = new(40, 30), before = page.Stage.Seen.Position;
        await Point(at);
        await Push(new InputEventMouseButton { Position = at, GlobalPosition = at, ButtonIndex = MouseButton.Middle, Pressed = true, ButtonMask = Held });
        await Push(new InputEventMouseMotion { Position = at + by, GlobalPosition = at + by, Relative = by, ButtonMask = Held });
        await Push(new InputEventMouseButton { Position = at + by, GlobalPosition = at + by, ButtonIndex = MouseButton.Middle });
        Must(page.Stage.Seen.Position != before, $"the middle button moves the fort: {when}", page.Stage.Seen.Position);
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
        await Until(() => page.Hand!.HasFollowed);
        Must(page.Hand!.Says is { Does: not null } says && Equals(says.Place, yard), "the work yard takes them", page.Hand.Says);
        Must(page.Jobs.Visible && !page.Stage.HasPeople, "while somebody is held the Jobs layer is there");
        await Hold(In(room), false);
        await Until(() => now.PersonView(who).Place == yard && page.Stage.HasPeople && page.Hand.IsEmpty);
        Must(now.PersonView(who).Place == yard, "let go over a room they work there", now.PersonView(who).Place);
        Must(!page.Jobs.Visible && page.Stage.HasPeople && page.Hand.Holds is null, "then the fort is as it was");

        await Drag(Of(who), In(gate));
        await Until(() => page.Hand.HasFollowed);
        Must(page.Hand.Says?.Welcome == Welcome.Refused, "the gate has no job for them", page.Hand.Says);
        await Hold(In(gate), false);
        await Until(() => page.Hand.IsEmpty);
        Must(now.PersonView(who).Place == yard, "refused they go back", now.PersonView(who).Place);

        await Click(Of(who));
        Must(page.Hand.Holds?.Unit == who, "a press picks up as well", page.Hand.Holds);
        await Key(Godot.Key.Escape);
        await Until(() => page.Hand.IsEmpty);
        Must(page.Hand.Holds is null && open.IsGroundOnTop && now.PersonView(who).Place == yard, "Escape puts them back and opens nothing");
        await Click(Of(who));
        await Point(page.Tray.Row.GetCenter());
        await Until(() => page.Hand.HasFollowed);
        await Click(page.Tray.Row.GetCenter());
        await Until(() => now.PersonView(who).Place is null && page.Hand.IsEmpty);
        Must(now.PersonView(who).Place is null, "put down on the row of cards they have no job", now.PersonView(who).Place);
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
        MenuOf larks = new("The Iron Larks", "The Iron Larks", CanSave: true, name => written = name, () => { });
        boxes.OpenSave(larks);
        await Until(() => Deeds().Count > 0);
        await Type("Snow");
        await Key(Godot.Key.Enter);
        await Until(() => written == "Snow" && open.IsGroundOnTop);
        Must(written == "Snow" && open.IsGroundOnTop, "a new name is written at once", written);

        boxes.OpenSave(larks);
        await Until(() => Deeds().Count > 0);
        await Settle();
        await Type("Before the dragon");
        int deeds = Deeds().Count;
        await Key(Godot.Key.Enter);
        await Until(() => Deeds().Count > deeds);
        Must(written == "Snow", "over an old one it asks first", written);
        await Settle();
        await Click(Middle(Deeds()[^1]));
        await Until(() => written == "Before the dragon" && open.IsGroundOnTop);
        Must(written == "Before the dragon" && open.IsGroundOnTop, "then it writes over it", written);

        boxes.OpenLoad(isInGame: true);
        await Until(() => Deeds().Count > 0);
        await Settle();
        deeds = Deeds().Count;
        await Click(Middle(Deeds()[0]));
        await Until(() => Deeds().Count > deeds);
        Must(loaded is null, "in a game, Load asks first");
        await Settle();
        await Click(Middle(Deeds()[^1]));
        await Until(() => loaded is not null);
        Must(loaded?.About?.Game.Week == 14, "then it loads the newest", loaded);
        open.CloseAll();

        int before = folder.All().Count;
        boxes.OpenLoad(isInGame: false);
        SignButton? Bin() => All<SignButton>().FirstOrDefault(button => button.GetParent() is HBoxContainer && button.MouseFilter == Control.MouseFilterEnum.Stop);
        await Until(() => Bin() is not null);
        await Settle();
        deeds = Deeds().Count;
        await Click(Middle(Bin()!));
        await Until(() => Deeds().Count > deeds);
        Must(folder.All().Count == before, "Delete asks first");
        await Settle();
        await Click(Middle(Deeds()[^1]));
        await Until(() => folder.All().Count == before - 1);
        Must(folder.All().Count == before - 1, "then it deletes one", folder.All().Count);
        open.CloseAll();
    }

    private async Task PopupGoesBack()
    {
        PopupOf One(Line name) => new(CarvingOf.Popup("trait"), name, Line.Of("menu/title"));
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
}
