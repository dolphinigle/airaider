using System.Diagnostics;
using System.Globalization;
using Godot;
using Misfits.Core;
using Misfits.Fort;
using Misfits.Game.Fort;
using Misfits.Game.Fort.Page;
using Misfits.Game.Fort.Page.AllJobs;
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
/// processor busy says nothing: then it waits for a quiet moment, and if none comes it says that it couldn't measure.
/// </summary>
internal sealed class LagTest(Node on, KitTools kit, OpenThings open)
{
    private const int Pictures = 60, Times = 5, Faults = 3, Rounds = 3, Planted = 20, LongestWait = 180;
    private const double Longest = 1000.0 / Pictures;
    // The largest the game shows. The old ground, fort/shared/ground3 (55 MB opened), is larger and took 20 ms; the finished lands replaced it.
    private static readonly string[] Heaviest = ["land/volcanic/winter-front", "land/volcanic/winter-ground", "land/volcanic/deep"];

    /// <summary>One thing the player does. What it needs is made ready before, off the clock.</summary>
    private sealed record Step(string Name, Func<Task> Ready, Func<Task> Play);

    private enum Verdict { Holds, Lags, NotMeasured }

    private readonly Reading _company = SomeCompany.Of("full");
    private readonly List<double> _work = [];
    private FortPageView Full => field ??= _company.FortPageView(coming: null);
    private int _waited;
    private long _began;
    private double _stood;

    public static async void Run(Node on, KitTools kit, OpenThings open)
    {
        LagTest test = new(on, kit, open);
        Verdict verdict = Verdict.Lags;
        try { verdict = await test.All(OS.GetCmdlineUserArgs().Contains("--pause")); }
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
        on.GetTree().ProcessFrame += () => (_began, _stood) = (Stopwatch.GetTimestamp(), Stood());
        RenderingServer.FramePostDraw += () => _work.Add(Stopwatch.GetElapsedTime(_began).TotalMilliseconds - (Stood() - _stood));
        await Wait(60);
        GD.Print($"Drawn at {on.GetViewport().GetVisibleRect().Size} by {RenderingServer.GetVideoAdapterName()}");
        if (RenderingServer.GetVideoAdapterType() == RenderingDevice.DeviceType.Cpu)
        {
            GD.Print("Not measured: no graphics card can be used, the processor draws. After an update of its driver the PC must be started anew.");
            return Verdict.NotMeasured;
        }
        List<Verdict> verdicts = [];
        foreach (Step step in Steps(isPaused)) verdicts.Add(await Judge(step));
        Verdict all = verdicts.Contains(Verdict.Lags) ? Verdict.Lags : verdicts.Contains(Verdict.NotMeasured) ? Verdict.NotMeasured : Verdict.Holds;
        GD.Print(all switch { Verdict.Holds => "Nothing lags.", Verdict.Lags => "It lags.", _ => "Not all could be measured: other programs keep the PC busy." });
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
            foreach (string heavy in Heaviest) yield return ComesIn(heavy);
        }
    }

    private Step Pause() => new($"a pause of {Planted} ms, put in on purpose", Nothing, async () =>
    {
        await Wait(20);
        Thread.Sleep(Planted);
        await Wait(20);
    });

    private Step Menu()
    {
        SaveBoxes saves = new(kit, open, SomeSaves.Written(), _ => { }, TimeProvider.System);
        return new("the menu opens, then Load, and both close", Nothing, async () =>
        {
            MenuBox.Open(kit, open, saves, new("", CanSave: true, _ => { }, () => { }));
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
            while (!kit.Pictures.IsComplete) await Wait(1);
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
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            for (int frame = 0; frame < 120; frame++)
            {
                stage!.LookAt(new(frame * 65, 1200 - frame * 35), .5f - .4f * MathF.Sin(MathF.PI * frame / 120));
                await Wait(1);
            }
        });
    }

    /// <summary>One layer of the fort after the other, a room told about in those that do, and the building tree.</summary>
    private Step LayersAndTree()
    {
        FortPage? fort = null;
        Key<BuildingKind> told = Full.Toggles.Buildings[0].Building;
        return new("the fort's layers one after the other, and the building tree", async () =>
        {
            fort = OpenFort();
            await Wait(60);
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            foreach (Goes layer in new[] { Goes.JobsLayer, Goes.Toggles, Goes.DataView, Goes.Build })
            {
                fort!.Switch(layer);
                await Wait(12);
                if (layer is not (Goes.JobsLayer or Goes.Toggles)) continue;
                fort.Pick(told);
                await Wait(10);
            }
            fort!.ShowTree();
            await Wait(20);
            fort.StepBack();
            fort.Switch(Goes.Rooms);
            await Wait(20);
        });
    }

    private Step AllJobs()
    {
        JobsPage? page = null;
        return new("the Jobs screen: a building told about, the wide list, somebody carried over it", async () =>
        {
            open.CloseAll();
            page = new(kit, new(() => _company, _ => false, (_, _, _) => { }), _ => { }, () => { });
            open.Open(page, Layer.Page);
            page.Show(Full);
            await Wait(60);
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            page!.Pick(Full.Jobs[0].Building);
            await Wait(15);
            page.StepBack();
            await Wait(15);
            page.Widen();
            await Wait(15);
            page.StepBack();
            await Wait(15);
            page.Hand.Hold(_company.Roster().First(person => person.Place is not null && _company.WhyNotHeld(person.Unit) is null), page.Size / 2);
            for (int frame = 0; frame < 60; frame++)
            {
                page.Hand.Point(page.Size * new Vector2(.1f + frame / 75f, .3f + .3f * MathF.Sin(frame * .2f)));
                await Wait(1);
            }
            page.Hand.PutBack();
            await Wait(30);
        });
    }

    /// <summary>All 55 buildings say what they think of the one in hand, and the Jobs layer comes and goes.</summary>
    private Step SomebodyIsCarried()
    {
        FortPage? fort = null;
        PersonView who = _company.Roster().First(person => person.Place is not null && _company.WhyNotHeld(person.Unit) is null);
        return new("somebody is lifted, carried over the whole fort and let go", async () =>
        {
            fort = OpenFort();
            await Wait(60);
            while (!kit.Pictures.IsComplete) await Wait(1);
        }, async () =>
        {
            Rect2 free = fort!.FreeForFort;
            fort.Hand!.Hold(who, free.GetCenter());
            for (int frame = 0; frame < 90; frame++)
            {
                fort.Hand.Point(free.Position + free.Size * new Vector2(.5f + .45f * MathF.Sin(frame * .21f), frame / 90f));
                await Wait(1);
            }
            fort.Hand.PutBack();
            await Wait(30);
        });
    }

    private FortPage OpenFort()
    {
        FortPage fort = new(kit, _ => { });
        open.Open(fort, Layer.Page);
        fort.CanPlay(new(() => _company, _ => false, (_, _, _) => { }));
        fort.Show(Full);
        return fort;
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
            while (!kit.Pictures.IsComplete) await Wait(1);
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
        for (int slow = 0; slow < Rounds;)
        {
            OtherPrograms others = new();
            bool isFast = await HoldsOnce(step, others);
            if (isFast) return Verdict.Holds;
            if (others.Cores <= OtherPrograms.Bearable) slow++;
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
            if (others.Cores <= OtherPrograms.Bearable) return true;
        }
        return false;
    }

    private async Task<bool> HoldsOnce(Step step, OtherPrograms others)
    {
        List<double> worst = [];
        for (int time = 0; time < Times; time++)
        {
            await step.Ready();
            await Wait(5);
            _work.Clear();
            await step.Play();
            worst.Add(_work.DefaultIfEmpty().Max());
            open.CloseAll();
        }
        bool isFast = worst.Count(frame => frame > Longest) < Faults;
        double busy = others.Cores;
        string says = isFast ? "ok   " : busy <= OtherPrograms.Bearable ? "LAGS " : "busy ";
        GD.Print(string.Create(CultureInfo.InvariantCulture, $"{says} {step.Name}: longest frame {string.Join(", ", worst.Select(frame => frame.ToString("0.0", CultureInfo.InvariantCulture)))} ms; others used {busy:0.0} cores"));
        return isFast;
    }

    /// <summary>All pictures leave the memory, so that the next one is opened anew.</summary>
    private async Task LetGo()
    {
        kit.Pictures.Forget();
        await Wait(10);
    }

    /// <summary>How long, in milliseconds, the game stood ready and other programs had the processor: Linux counts it. Waiting for the disk or for each other isn't in it.</summary>
    private static double Stood() => double.Parse(File.ReadAllText("/proc/thread-self/schedstat").Split(' ')[1], CultureInfo.InvariantCulture) / 1e6;

    private static Task Nothing() => Task.CompletedTask;

    private async Task Wait(int frames)
    {
        for (int frame = 0; frame < frames; frame++) await on.ToSignal(on.GetTree(), SceneTree.SignalName.ProcessFrame);
    }
}
