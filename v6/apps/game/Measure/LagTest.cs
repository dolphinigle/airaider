using System.Globalization;
using Godot;
using Misfits.Core;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Gallery;
using Misfits.Game.Kit;
using Misfits.Game.Kit.Layers;
using Misfits.Game.Kit.Pieces;
using Misfits.Game.People;
using Misfits.Game.Screens;
using Misfits.Views;

namespace Misfits.Game.Measure;

/// <summary>
/// Plays by a script and watches every frame (v6-build.md section 1): <c>-- --lag</c>, by tools/lag.sh. Each step is played five times. A frame that took
/// too long in most of them is a fault of ours, if it stays so in three rounds. What is fast is fast; but what is slow while other programs keep the
/// processor or the memory busy says nothing: then it waits for a quiet moment, and if none comes it says that it couldn't measure.
/// </summary>
internal sealed partial class LagTest(Node on, KitTools kit, OpenThings open)
{
    private const int Pictures = 60, Times = 5, Faults = 3, Rounds = 3, Planted = 20, LongestWait = 180;
    /// <summary>For whoever looks for a reason: only the steps with this in their name, or this|or this, and one round of each.</summary>
    private const string Only = "--only=";
    private const double Longest = 1000.0 / Pictures, Freeze = 50;
    // The largest the game shows. The old ground, fort/shared/ground3 (55 MB opened), is larger and took 20 ms; the finished lands replaced it.
    private static readonly string[] Heaviest = ["land/volcanic/winter-front", "land/volcanic/winter-ground", "land/volcanic/deep"];

    /// <summary>One thing the player does. What it needs is made ready before, off the clock.</summary>
    private sealed record Step(string Name, Func<Task> Ready, Func<Task> Play, bool IsPlanted = false);

    private enum Verdict { Holds, Lags, NotMeasured }

    private readonly Reading _company = SomeCompany.Of("full");
    private FrameWork Work => field ??= new(on);
    private FortPageView Full => field ??= _company.FortPageView(coming: null);
    private readonly Yardstick _yardstick = new();
    private int _waited, _rounds = Rounds;

    public static async void Run(Node on, KitTools kit, OpenThings open)
    {
        Verdict verdict = Verdict.Lags;
        try { verdict = await new LagTest(on, kit, open).All(OS.GetCmdlineUserArgs().Contains("--pause")); }
        catch (Exception broken) { GD.Print("FAULT: " + broken); }
        on.GetTree().Quit(verdict switch { Verdict.Holds => 0, Verdict.Lags => 1, _ => 3 });
    }

    private async Task<Verdict> All(bool isPaused)
    {
        // As fast as a usual screen, whatever this one can: how much is handed to the graphics card hangs on the number of frames.
        Engine.MaxFps = Pictures;
        DisplayServer.WindowSetVsyncMode(DisplayServer.VSyncMode.Disabled);
        // The window is tiny, because a screen nobody sees copies every picture by hand (30 ms); the game itself is drawn at full size.
        on.GetWindow().ContentScaleMode = Window.ContentScaleModeEnum.Viewport;
        // What counts is the work of a frame, from its beginning until it is drawn: how evenly the PC wakes the game between two frames isn't ours.
        Work.Begin();
        await Wait(60);
        GD.Print($"Drawn at {on.GetViewport().GetVisibleRect().Size} by {RenderingServer.GetVideoAdapterName()}");
        if (RenderingServer.GetVideoAdapterType() == RenderingDevice.DeviceType.Cpu)
        {
            GD.Print("Not measured: no graphics card can be used, the processor draws. After an update of its driver the PC must be started anew.");
            return Verdict.NotMeasured;
        }
        List<(Step Step, Verdict Is)> judged = [];
        string? only = OS.GetCmdlineUserArgs().FirstOrDefault(one => one.StartsWith(Only, StringComparison.Ordinal))?[Only.Length..];
        if (only is not null) _rounds = 1;
        foreach (Step step in Steps(isPaused).Where(step => only is null || only.Split('|').Any(part => step.Name.Contains(part, StringComparison.Ordinal)))) judged.Add((step, await Judge(step)));
        bool Any(Verdict verdict) => judged.Exists(one => one.Is == verdict);
        Verdict all = Any(Verdict.Lags) ? Verdict.Lags : Any(Verdict.NotMeasured) ? Verdict.NotMeasured : Verdict.Holds;
        GD.Print(all switch { Verdict.Holds => "Nothing lags.", Verdict.Lags => "It lags.", _ => $"Not measured, because other programs keep the PC busy: {string.Join("; ", judged.Where(one => one.Is == Verdict.NotMeasured).Select(one => one.Step.Name))}." });
        return all;
    }

    private IEnumerable<Step> Steps(bool isPaused)
    {
        yield return new("nothing at all", Nothing, () => Wait(60));
        if (isPaused) yield return Pause();
        else
        {
            yield return Menu();
            yield return Buttons();
            yield return LongList();
            yield return People(areCards: true);
            yield return People(areCards: false);
            yield return FortChanges();
            yield return FortMoves();
            yield return SomebodyIsCarried();
            yield return LayersAndTree();
            yield return AllJobs();
            yield return Inside();
            yield return Goods();
            yield return Teaching();
            yield return Captives();
            yield return MailRoom();
            foreach (string heavy in Heaviest) yield return ComesIn(heavy);
            // Last: from the first of them on a whole game is open.
            yield return PutToWork();
            yield return WorkOnPages();
            yield return SquadAndTiles();
        }
    }

    private Step Pause() => new($"a pause of {Planted} ms, put in on purpose", Nothing, async () =>
    {
        await Wait(20);
        Thread.Sleep(Planted);
        await Wait(20);
    }, IsPlanted: true);

    private Step Menu()
    {
        SaveBoxes saves = new(kit, open, SomeSaves.Written(), _ => { }, TimeProvider.System);
        return new("the menu opens, then Load, and both close", Nothing, async () =>
        {
            MenuBox.Open(kit, open, saves, () => { }, new("", "", CanSave: true, _ => { }, () => { }));
            await Wait(10);
            saves.OpenLoad(isInGame: true);
            await Wait(10);
            open.CloseTop();
            await Wait(5);
            open.CloseTop();
            await Wait(5);
        });
    }

    private Step Buttons() => new("a page with everything on it opens", Nothing, async () =>
    {
        open.Open(new AllPieces(kit, isButtons: true), Layer.Page);
        await Wait(20);
        open.CloseAll();
        await Wait(5);
    });

    /// <summary>The fort's page stands from the beginning to the end of a game. What happens on it is that something changes; here everything does at once.</summary>
    private Step FortChanges()
    {
        FortPage? fort = null;
        FortPageView one = Full, other = one with
        {
            Fort = one.Fort with { Season = new("winter"), HasSnow = true },
            People = [.. one.People.Reverse()],
            Goods = new([.. one.Goods.Makers.Reverse()]),
            Bar = one.Bar with { Week = one.Bar.Week + 1 },
        };
        return new("everything on the fort's page changes", async () =>
        {
            fort = OpenFort();
            await Settled();
        }, async () =>
        {
            fort!.Show(other);
            await Wait(40);
            fort.Show(one);
            await Wait(40);
        });
    }

    private Step FortMoves()
    {
        FortStage? stage = null;
        return new("the camera goes from end to end of the fort, near and far", async () =>
        {
            stage = OpenFort().Stage;
            await Settled();
        }, async () =>
        {
            for (int frame = 0; frame < 120; frame++)
            {
                stage!.LookAt(new(frame * 65, 1200 - frame * 35), .5f - .4f * MathF.Sin(MathF.PI * frame / 120));
                await Wait(1);
            }
        });
    }

    private Step LongList()
    {
        ScrollList? list = null;
        return new("a list of a thousand rows scrolls from end to end", async () =>
        {
            list = new(kit, 44, () => new Words("", TextSize.Plain, Weight.Bold), (row, at) => ((Words)row).Text = kit.Book.Say(Line.Of("gallery/row", ("number", Amount.Of(at + 1)))), Line.Of("gallery/empty"));
            open.Open(list, Layer.Page);
            await Wait(5);
            list.Show(1000);
        }, async () =>
        {
            for (int frame = 0; frame < 90; frame++)
            {
                list!.ScrollTo(frame * 620);
                await Wait(1);
            }
        });
    }

    /// <summary>Everybody of the largest company there can be, in their rooms and breathing.</summary>
    private Step People(bool areCards)
    {
        PeopleList? list = null;
        Reading game = SomeCompany.Of("full");
        return new($"the Roster scrolls from end to end, in {(areCards ? "cards" : "rows")}", async () =>
        {
            list = new(kit, Picking.OfCompany, PeopleListState.AtFirst with { IsCards = areCards }, _ => { });
            open.Open(list, Layer.Page);
            list.Show(game.Roster());
            await Settled();
        }, async () =>
        {
            for (int frame = 0; frame < 120; frame++)
            {
                list!.ScrollTo(frame * (areCards ? 80 : 45));
                await Wait(1);
            }
        });
    }

    /// <summary>The weak spot folder 3 measured (E-0782): a large picture is seen for the first time while the page moves.</summary>
    private Step ComesIn(string heavy) => new($"a page moves while {heavy} comes in", async () =>
    {
        if (!kit.Pictures.Has(heavy)) throw new InvalidOperationException($"{heavy} is gone; name another large picture.");
        open.Open(new Control(), Layer.Page);
        await LetGo();
    }, async () =>
    {
        PictureBox picture = new(kit, heavy) { Size = new(3840, 1600) };
        open.GetChild(-1).AddChild(picture);
        for (int frame = 0; frame < 90; frame++)
        {
            picture.Position = new(-frame * 12, 0);
            await Wait(1);
        }
    });

    private async Task<Verdict> Judge(Step step)
    {
        for (int slow = 0; slow < _rounds;)
        {
            OtherPrograms others = new();
            (bool isFast, double slowness) = await HoldsOnce(step, others);
            if (isFast) return Verdict.Holds;
            // A pause put in on purpose only has to be seen; it is just as long on a busy PC.
            if (step.IsPlanted) return Verdict.Lags;
            if (others.Cores <= OtherPrograms.Bearable && slowness <= Yardstick.Bearable) slow++;
            else if (!await GetsQuiet()) return Verdict.NotMeasured;
            await Wait(Pictures);
        }
        return Verdict.Lags;
    }

    /// <summary>Waits until the PC is quiet for some seconds; all waiting of one test together has an end.</summary>
    private async Task<bool> GetsQuiet()
    {
        const int Seconds = 4;
        while (_waited < LongestWait)
        {
            OtherPrograms others = new();
            await Task.Delay(TimeSpan.FromSeconds(Seconds));
            _waited += Seconds;
            if (others.Cores <= OtherPrograms.Bearable && _yardstick.Now() <= Yardstick.Bearable) return true;
        }
        return false;
    }

    /// <returns>Whether it was fast enough, and how much longer than at its best the PC took for everything meanwhile.</returns>
    private async Task<(bool IsFast, double Slowness)> HoldsOnce(Step step, OtherPrograms others)
    {
        List<double> worst = [];
        List<string> slow = [], first = [];
        List<double> slowness = [];
        for (int time = 0; time < Times; time++)
        {
            await step.Ready();
            // What the preparing left lying about isn't the step's to clear. Only once: a player meets the leftovers of what they did before, and --leftovers leaves even these.
            if (time == 0 && !OS.GetCmdlineUserArgs().Contains("--leftovers")) GC.Collect();
            slowness.Add(_yardstick.Now());
            await Wait(5);
            Work.Begin();
            await step.Play();
            worst.Add(Work.Longest);
            // It isn't judged, but the player meets it too: what would be seen as a freeze is named.
            if (time == 0) first = [.. Work.Over(Freeze)];
            // The first time is slower for everybody; the next slowest shows what is ours.
            if (time == 1 || time > 1 && worst[time] == worst.Skip(1).Max()) slow = [.. Work.Over(Longest)];
            open.CloseAll();
        }
        bool isFast = worst.Count(frame => frame > Longest) < Faults;
        double busy = others.Cores, usual = slowness.Order().ElementAt(Times / 2);
        string says = isFast ? "ok   " : step.IsPlanted || busy <= OtherPrograms.Bearable && usual <= Yardstick.Bearable ? "LAGS " : "busy ";
        GD.Print(string.Create(CultureInfo.InvariantCulture, $"{says} {step.Name}: longest frame {string.Join(", ", worst.Select(frame => frame.ToString("0.0", CultureInfo.InvariantCulture)))} ms; {Work.Usual}; others used {busy:0.0} cores, the PC took {usual:0.00} times its best"));
        foreach (string frame in first) GD.Print("      the first time, " + frame);
        if (!isFast) foreach (string frame in slow) GD.Print("      " + frame);
        return (isFast, usual);
    }

    /// <summary>All pictures leave the memory, so that the next one is opened anew.</summary>
    private async Task LetGo()
    {
        kit.Pictures.Forget();
        await Wait(10);
    }

    /// <summary>Everything is made and every picture is there.</summary>
    private async Task Settled()
    {
        while (!kit.Turns.IsIdle || !kit.Pictures.IsComplete) await Wait(1);
    }

    private static Task Nothing() => Task.CompletedTask;

    private async Task Wait(int frames)
    {
        for (int frame = 0; frame < frames; frame++) await on.ToSignal(on.GetTree(), SceneTree.SignalName.ProcessFrame);
    }
}
