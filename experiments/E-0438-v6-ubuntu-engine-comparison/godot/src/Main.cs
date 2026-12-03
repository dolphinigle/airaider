// Entry: builds the render pipeline (scene SubViewport -> bloom SubViewports -> composite),
// the week UI, and the TRIAL_OUT measurement runner.
using Godot;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;

namespace TrialGodot;

public partial class Main : Node
{
    Assets assets;
    Campaign campaign;
    Battle battle;
    SubViewport sceneVp;
    ShaderMaterial compositeMat;

    // UI
    Label statusLabel, fpsLabel, jobLabel, previewLabel, beatLabel, reportLabel, qualityLabel;
    Button assignBtn, questBtn, sendBtn, backBtn, skipBtn, againBtn, fullBtn;
    Button[] qualityBtns;
    Control jobsPanel, questPanel, fightBar, reportPanel;

    // trial
    bool trial;
    string trialOut, stillsDir, quality = "high";
    const int WarmLoops = 1;
    int MeasureLoops = 2; // TRIAL_MEASURE_LOOPS=0: evidence-only run (warm-up loop + stills)
    bool measuring, startMeasureNext;
    ulong lastTick, measureStartTick, measureEndTick;
    readonly List<double> frameMs = new();
    readonly List<Dictionary<string, object>> controlLog = new();
    readonly List<string> stills = new();
    (string name, double at)? pendingStill;
    readonly Dictionary<string, int> measuredBeatPlays = new();
    double fpsAcc; int fpsFrames;

    Vector2I capturedPixels;
    readonly bool fullHd = OS.GetEnvironment("TRIAL_HD") == "1";
    public override void _Ready()
    {
        trialOut = OS.GetEnvironment("TRIAL_OUT");
        trial = !string.IsNullOrEmpty(trialOut);
        string q = OS.GetEnvironment("TRIAL_QUALITY");
        if (!string.IsNullOrEmpty(q)) quality = q.ToLowerInvariant();
        if (int.TryParse(OS.GetEnvironment("TRIAL_MEASURE_LOOPS"), out int ml) && ml >= 0) MeasureLoops = ml;

        DisplayServer.WindowSetVsyncMode(DisplayServer.VSyncMode.Enabled);
        if (trial)
        {
            if (fullHd) DisplayServer.WindowSetMode(DisplayServer.WindowMode.Fullscreen);
            else
            {
                DisplayServer.WindowSetMode(DisplayServer.WindowMode.Windowed);
                DisplayServer.WindowSetSize(new Vector2I(1280, 720));
            }
            stillsDir = Path.Combine(Path.GetDirectoryName(trialOut) ?? ".", Path.GetFileNameWithoutExtension(trialOut) + "-stills");
            Directory.CreateDirectory(stillsDir);
        }

        FxTextures.Build();
        assets = Assets.Load();
        campaign = new Campaign(assets.Week, assets.Gold, assets.Food, assets.Wages, assets.QuestPay, assets.HuntFood);
        BuildPipeline();
        BuildUi();
        battle.BeatStarted += OnBeat;
        battle.ImpactHit += OnImpact;
        battle.LoopCompleted += OnLoop;
        battle.Finished += OnFightFinished;
        Refresh();
        GD.Print($"[trial-godot] renderer={RenderingServer.GetCurrentRenderingDriverName()} method={RenderingServer.GetCurrentRenderingMethod()} adapter={RenderingServer.GetVideoAdapterName()} quality={quality} assets={assets.Dir}");
        if (trial) _ = RunTrial();
    }

    // ------------------------------------------------------------ rendering pipeline

    static SubViewport Vp(int w, int h) => new()
    {
        Size = new Vector2I(w, h),
        RenderTargetUpdateMode = SubViewport.UpdateMode.Always,
        Disable3D = true,
        TransparentBg = false,
        CanvasItemDefaultTextureFilter = Viewport.DefaultCanvasItemTextureFilter.LinearWithMipmaps,
    };

    static TextureRect Pass(Texture2D src, string shader, params (string k, Variant v)[] p)
    {
        var mat = new ShaderMaterial { Shader = GD.Load<Shader>("res://shaders/" + shader) };
        foreach (var (k, v) in p) mat.SetShaderParameter(k, v);
        var r = new TextureRect
        {
            Texture = src, Material = mat, MouseFilter = Control.MouseFilterEnum.Ignore,
            ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, StretchMode = TextureRect.StretchModeEnum.Scale,
            TextureFilter = CanvasItem.TextureFilterEnum.Linear,
        };
        r.SetAnchorsPreset(Control.LayoutPreset.FullRect);
        return r;
    }

    void BuildPipeline()
    {
        // Compose in 1280x720 logical units and rasterize at the selected physical resolution.
        float density = fullHd ? 1.5f : 1f;
        int width = (int)(assets.Width * density), height = (int)(assets.Height * density);
        sceneVp = Vp(width, height);
        battle = new Battle();
        sceneVp.AddChild(battle);
        battle.Setup(assets, quality, density);

        // Bloom: bright pass at 1/2, two separable blur levels at 1/4 and 1/8.
        // Each pass's SubViewport is nested inside the next one so it renders first.
        var bright = Vp(width / 2, height / 2);
        bright.AddChild(sceneVp);
        bright.AddChild(Pass(sceneVp.GetTexture(), "bright.gdshader"));
        var h1 = Vp(width / 4, height / 4);
        h1.AddChild(bright);
        h1.AddChild(Pass(bright.GetTexture(), "blur.gdshader", ("dir", new Vector2(1, 0)), ("spread", 1.2f)));
        var v1 = Vp(width / 4, height / 4);
        v1.AddChild(h1);
        v1.AddChild(Pass(h1.GetTexture(), "blur.gdshader", ("dir", new Vector2(0, 1)), ("spread", 1.2f)));
        var h2 = Vp(width / 8, height / 8);
        h2.AddChild(v1);
        h2.AddChild(Pass(v1.GetTexture(), "blur.gdshader", ("dir", new Vector2(1, 0)), ("spread", 1.6f)));
        var v2 = Vp(width / 8, height / 8);
        v2.AddChild(h2);
        v2.AddChild(Pass(h2.GetTexture(), "blur.gdshader", ("dir", new Vector2(0, 1)), ("spread", 1.6f)));
        AddChild(v2);

        var comp = Pass(sceneVp.GetTexture(), "composite.gdshader",
            ("bloom_a", v1.GetTexture()), ("bloom_b", v2.GetTexture()), ("bloom_strength", 0.8f));
        compositeMat = (ShaderMaterial)comp.Material;
        AddChild(comp);
    }

    // ------------------------------------------------------------ UI

    static Shortcut Keys(params Key[] keys)
    {
        var arr = new Godot.Collections.Array();
        foreach (var k in keys) arr.Add(new InputEventKey { Keycode = k });
        return new Shortcut { Events = arr };
    }

    static Button Btn(string text, Action onPress, params Key[] keys)
    {
        var b = new Button { Text = text, FocusMode = Control.FocusModeEnum.None, Shortcut = Keys(keys), ShortcutInTooltip = false };
        b.AddThemeFontSizeOverride("font_size", 20);
        b.CustomMinimumSize = new Vector2(0, 40);
        b.Pressed += onPress;
        return b;
    }

    static Label Lbl(string text, int size = 18)
    {
        var l = new Label { Text = text };
        l.AddThemeFontSizeOverride("font_size", size);
        return l;
    }

    static PanelContainer Panel(Vector2 pos, float width, out VBoxContainer box)
    {
        var p = new PanelContainer { Position = pos, CustomMinimumSize = new Vector2(width, 0) };
        var style = new StyleBoxFlat
        {
            BgColor = new Color(0.07f, 0.06f, 0.08f, 0.88f), BorderColor = new Color(0.75f, 0.6f, 0.35f),
            ContentMarginLeft = 18, ContentMarginRight = 18, ContentMarginTop = 14, ContentMarginBottom = 14,
        };
        style.SetBorderWidthAll(2);
        style.SetCornerRadiusAll(6);
        p.AddThemeStyleboxOverride("panel", style);
        box = new VBoxContainer();
        box.AddThemeConstantOverride("separation", 10);
        p.AddChild(box);
        return p;
    }

    void BuildUi()
    {
        var ui = new CanvasLayer { Layer = 10 };
        AddChild(ui);

        var top = Panel(new Vector2(12, 10), 1256, out var topBox);
        var bar = new HBoxContainer();
        bar.AddThemeConstantOverride("separation", 12);
        topBox.AddChild(bar);
        statusLabel = Lbl("", 22);
        statusLabel.SizeFlagsHorizontal = Control.SizeFlags.ExpandFill;
        bar.AddChild(statusLabel);
        fpsLabel = Lbl("", 16);
        bar.AddChild(fpsLabel);
        qualityLabel = Lbl("Quality", 16);
        bar.AddChild(qualityLabel);
        qualityBtns = new[]
        {
            Btn("1 Low", () => SetQuality("low"), Key.Key1),
            Btn("2 Medium", () => SetQuality("medium"), Key.Key2),
            Btn("3 High", () => SetQuality("high"), Key.Key3),
        };
        foreach (var b in qualityBtns) { b.ToggleMode = true; bar.AddChild(b); }
        fullBtn = Btn("F11 Fullscreen", ToggleFullscreen, Key.F11);
        bar.AddChild(fullBtn);
        ui.AddChild(top);

        jobsPanel = Panel(new Vector2(12, 96), 520, out var jobs);
        jobs.AddChild(Lbl("Jobs", 26));
        var row = new HBoxContainer();
        row.AddThemeConstantOverride("separation", 14);
        jobLabel = Lbl("", 20);
        jobLabel.SizeFlagsHorizontal = Control.SizeFlags.ExpandFill;
        row.AddChild(jobLabel);
        assignBtn = Btn("", OnAssign, Key.H);
        row.AddChild(assignBtn);
        jobs.AddChild(row);
        previewLabel = Lbl("", 18);
        jobs.AddChild(previewLabel);
        questBtn = Btn("Open quest  [Q]", OnOpenQuest, Key.Q);
        jobs.AddChild(questBtn);
        ui.AddChild(jobsPanel);

        questPanel = Panel(new Vector2(12, 96), 520, out var quest);
        quest.AddChild(Lbl("Quest: the orc in the castle hall", 24));
        quest.AddChild(Lbl($"Send Brann to clear the hall.\nReward +{assets.QuestPay} gold, paid at week end.", 18));
        var qrow = new HBoxContainer();
        qrow.AddThemeConstantOverride("separation", 14);
        sendBtn = Btn("Send Brann  [Enter]", OnSend, Key.Enter, Key.KpEnter);
        backBtn = Btn("Back  [Esc]", OnBack, Key.Escape);
        qrow.AddChild(sendBtn);
        qrow.AddChild(backBtn);
        quest.AddChild(qrow);
        ui.AddChild(questPanel);

        fightBar = Panel(new Vector2(12, 96), 520, out var fight);
        var frow = new HBoxContainer();
        frow.AddThemeConstantOverride("separation", 14);
        beatLabel = Lbl("", 22);
        beatLabel.SizeFlagsHorizontal = Control.SizeFlags.ExpandFill;
        frow.AddChild(beatLabel);
        skipBtn = Btn("Skip  [S]", OnSkip, Key.S, Key.Escape);
        frow.AddChild(skipBtn);
        fight.AddChild(frow);
        ui.AddChild(fightBar);

        reportPanel = Panel(new Vector2(380, 200), 520, out var rep);
        reportLabel = Lbl("", 22);
        rep.AddChild(reportLabel);
        againBtn = Btn("Play the week again  [R]", OnAgain, Key.R);
        rep.AddChild(againBtn);
        ui.AddChild(reportPanel);
    }

    void Refresh()
    {
        var c = campaign;
        statusLabel.Text = $"Week {c.Week}    Gold {c.Gold}    Food {c.Food}";
        jobLabel.Text = c.HunterAssigned ? "Brann: Hunter" : "Brann: no job";
        assignBtn.Text = c.HunterAssigned ? "Unassign  [H]" : "Assign hunter  [H]";
        previewLabel.Text =
            $"This week: food {c.Food} -> {c.PreviewFood} (hunter +{c.FoodProduced})\n" +
            $"gold {c.Gold} -> {c.PreviewGold(false)} (wages -{c.Wages}), +{c.QuestPay} if the quest is won";
        jobsPanel.Visible = c.Phase == Phase.Jobs;
        questPanel.Visible = c.Phase == Phase.Quest;
        fightBar.Visible = c.Phase == Phase.Fight;
        reportPanel.Visible = c.Phase == Phase.Report;
        reportLabel.Text = c.LastReport;
        for (int i = 0; i < qualityBtns.Length; i++)
            qualityBtns[i].SetPressedNoSignal(new[] { "low", "medium", "high" }[i] == battle.Quality);
        qualityLabel.Text = $"Quality ({battle.Budget} particles)";
    }

    void OnAssign() { campaign.ToggleHunter(); Refresh(); }
    void OnOpenQuest() { campaign.OpenQuest(); Refresh(); }
    void OnBack() { campaign.BackToJobs(); Refresh(); }
    void OnSend()
    {
        if (!campaign.Send()) return;
        Refresh();
        battle.StartFight(trial ? WarmLoops + MeasureLoops : 1);
    }
    void OnSkip()
    {
        if (campaign.Phase != Phase.Fight || trial) return;
        battle.StopFight();
        OnFightFinished();
    }
    void OnAgain() { campaign.Reset(); battle.StopFight(); Refresh(); }

    void OnFightFinished()
    {
        campaign.Resolve(true);
        Refresh();
    }

    void SetQuality(string q) { if (trial) return; battle.SetQuality(q); Refresh(); }

    void ToggleFullscreen()
    {
        if (trial) return;
        var m = DisplayServer.WindowGetMode();
        DisplayServer.WindowSetMode(m == DisplayServer.WindowMode.Fullscreen ? DisplayServer.WindowMode.Windowed : DisplayServer.WindowMode.Fullscreen);
    }

    void OnBeat(int i, string name)
    {
        beatLabel.Text = $"Beat {i + 1}/{battle.Recipes.Length}: {name}";
        if (measuring) measuredBeatPlays[name] = measuredBeatPlays.GetValueOrDefault(name) + 1;
    }

    void OnImpact(int i, string name)
    {
        if (trial && battle.LoopsDone < WarmLoops) pendingStill = (name, battle.Clock + 0.10);
    }

    void OnLoop(int done)
    {
        if (!trial) return;
        if (done == WarmLoops) startMeasureNext = true;
        if (done == WarmLoops + MeasureLoops) { measuring = false; measureEndTick = Time.GetTicksUsec(); }
    }

    public override void _Process(double delta)
    {
        ulong now = Time.GetTicksUsec();
        if (measuring) frameMs.Add((now - lastTick) / 1000.0);
        if (startMeasureNext)
        {
            startMeasureNext = false;
            measuring = true;
            measureStartTick = now;
            frameMs.Clear();
            measuredBeatPlays.Clear();
            measuredBeatPlays[battle.Recipes[battle.BeatIndex].Name] = 1;
            battle.Coverage.Clear();
        }
        lastTick = now;

        compositeMat.SetShaderParameter("flash", battle.ScreenFlash);
        compositeMat.SetShaderParameter("flash_color", battle.ScreenFlashColor);

        fpsAcc += delta; fpsFrames++;
        if (fpsAcc >= 0.5) { fpsLabel.Text = $"{fpsFrames / fpsAcc:0} fps"; fpsAcc = 0; fpsFrames = 0; }

        if (pendingStill is { } ps && battle.Clock >= ps.at)
        {
            pendingStill = null;
            Still($"beat-{Array.FindIndex(battle.Recipes, r => r.Name == ps.name) + 1}-{ps.name.Replace(' ', '-')}");
        }
    }

    // ------------------------------------------------------------ trial runner

    SignalAwaiter Frame() => ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);

    async Task Frames(int n) { for (int i = 0; i < n; i++) await Frame(); }

    void Still(string name)
    {
        if (!trial || DisplayServer.GetName() == "headless") return;
        var img = GetViewport().GetTexture()?.GetImage();
        if (img == null || img.IsEmpty()) return; // headless/dummy renderer
        capturedPixels = img.GetSize();
        string path = Path.Combine(stillsDir, name + ".png");
        img.SavePng(path);
        stills.Add(path);
    }

    /// Click a button through the real input path (mouse events into the window); verify the effect.
    async Task Click(Button b, string name, Func<bool> done)
    {
        var center = b.GetGlobalRect().GetCenter();
        var screen = GetViewport().GetScreenTransform() * center;
        Input.ParseInputEvent(new InputEventMouseMotion { Position = screen, GlobalPosition = screen });
        await Frame();
        Input.ParseInputEvent(new InputEventMouseButton { ButtonIndex = MouseButton.Left, Pressed = true, Position = screen, GlobalPosition = screen, ButtonMask = MouseButtonMask.Left });
        await Frame();
        Input.ParseInputEvent(new InputEventMouseButton { ButtonIndex = MouseButton.Left, Pressed = false, Position = screen, GlobalPosition = screen });
        await Frames(3);
        bool ok = done();
        string method = "mouse";
        if (!ok) { b.EmitSignal(BaseButton.SignalName.Pressed); await Frames(2); ok = done(); method = "signal-fallback"; }
        controlLog.Add(new() { ["control"] = name, ["method"] = method, ["ok"] = ok, ["at"] = new[] { center.X, center.Y } });
    }

    async Task PressKey(Key k, string name, Func<bool> done)
    {
        Input.ParseInputEvent(new InputEventKey { Keycode = k, PhysicalKeycode = k, Pressed = true });
        await Frame();
        Input.ParseInputEvent(new InputEventKey { Keycode = k, PhysicalKeycode = k, Pressed = false });
        await Frames(2);
        controlLog.Add(new() { ["control"] = name, ["method"] = "keyboard", ["ok"] = done() });
    }

    async Task RunTrial()
    {
        await Frames(45);
        Still("00-jobs");
        await PressKey(Godot.Key.H, "assign hunter (key H)", () => campaign.HunterAssigned);
        await PressKey(Godot.Key.H, "unassign hunter (key H)", () => !campaign.HunterAssigned);
        await Click(assignBtn, "assign hunter (click)", () => campaign.HunterAssigned);
        await Frames(5);
        Still("01-jobs-assigned");
        await Click(questBtn, "open quest (click)", () => campaign.Phase == Phase.Quest);
        await Frames(5);
        Still("02-quest");
        await Click(sendBtn, "send (click)", () => campaign.Phase == Phase.Fight);
        // Warm-up loop, measured loops and stills run from the battle events; wait for the report.
        while (campaign.Phase != Phase.Report) await Frame();
        await Frames(20);
        Still("99-report");
        WriteResult();
        GetTree().Quit();
    }

    static double Pct(List<double> s, double p)
    {
        if (s.Count == 0) return 0;
        var o = s.OrderBy(x => x).ToList();
        return o[Math.Clamp((int)Math.Ceiling(p / 100.0 * o.Count) - 1, 0, o.Count - 1)];
    }

    void WriteResult()
    {
        var v = Engine.GetVersionInfo();
        double secs = (measureEndTick - measureStartTick) / 1e6;
        var cov = battle.Recipes.Select(r => new Dictionary<string, object>
        {
            ["beat"] = r.Name,
            ["timesPlayedMeasured"] = measuredBeatPlays.GetValueOrDefault(r.Name),
            ["particlesBudgeted"] = battle.BeatParticles.GetValueOrDefault(r.Name),
            ["effects"] = battle.Coverage.TryGetValue(r.Name, out var s) ? s.ToArray() : Array.Empty<string>(),
        }).ToList();
        var allEffects = battle.Coverage.Values.SelectMany(x => x).Distinct().OrderBy(x => x).ToArray();
        bool expectedOk = campaign.Week == 25 && campaign.Gold == 136 && campaign.Food == (campaign.HunterAssigned ? 22 : 16);
        var result = new Dictionary<string, object>
        {
            ["engine"] = "Godot .NET/C#",
            ["engineVersion"] = (string)v["string"],
            ["renderer"] = new Dictionary<string, object>
            {
                ["renderingDriver"] = RenderingServer.GetCurrentRenderingDriverName(),
                ["renderingMethod"] = RenderingServer.GetCurrentRenderingMethod(),
                ["adapterName"] = RenderingServer.GetVideoAdapterName(),
                ["adapterVendor"] = RenderingServer.GetVideoAdapterVendor(),
                ["apiVersion"] = RenderingServer.GetVideoAdapterApiVersion(),
                ["adapterType"] = RenderingServer.GetVideoAdapterType().ToString(),
            },
            ["os"] = OS.GetName() + " " + OS.GetVersion(),
            ["resolution"] = new Dictionary<string, object>
            {
                ["window"] = new[] { DisplayServer.WindowGetSize().X, DisplayServer.WindowGetSize().Y },
                ["scene"] = new[] { sceneVp.Size.X, sceneVp.Size.Y },
                ["output"] = new[] { capturedPixels.X, capturedPixels.Y },
                ["fullscreen"] = DisplayServer.WindowGetMode() == DisplayServer.WindowMode.Fullscreen,
                ["screenRefreshHz"] = DisplayServer.ScreenGetRefreshRate(),
            },
            ["vsync"] = DisplayServer.WindowGetVsyncMode().ToString(),
            ["quality"] = battle.Quality,
            ["particleBudget"] = battle.Budget,
            ["beatSeconds"] = assets.BeatSeconds,
            ["loops"] = new Dictionary<string, object> { ["warmup"] = WarmLoops, ["measured"] = MeasureLoops, ["loopSeconds"] = assets.BeatSeconds * battle.Recipes.Length },
            ["measuredSeconds"] = secs,
            ["frames"] = frameMs.Count,
            ["frameMsSource"] = "Time.GetTicksUsec() deltas between consecutive _Process calls (monotonic wall clock)",
            ["summary"] = new Dictionary<string, object>
            {
                ["meanMs"] = frameMs.Count > 0 ? frameMs.Average() : 0,
                ["p50Ms"] = Pct(frameMs, 50), ["p95Ms"] = Pct(frameMs, 95), ["p99Ms"] = Pct(frameMs, 99),
                ["maxMs"] = frameMs.Count > 0 ? frameMs.Max() : 0,
                ["fps"] = secs > 0 ? frameMs.Count / secs : 0,
                ["framesOver20ms"] = frameMs.Count(x => x > 20.0),
                ["framesOver33ms"] = frameMs.Count(x => x > 33.4),
            },
            ["frameMs"] = frameMs.Select(x => Math.Round(x, 3)).ToArray(),
            ["beatCoverage"] = cov,
            ["effectsCovered"] = allEffects,
            ["controls"] = controlLog,
            ["endState"] = new Dictionary<string, object>
            {
                ["screen"] = campaign.Phase.ToString().ToLowerInvariant(),
                ["week"] = campaign.Week, ["gold"] = campaign.Gold, ["food"] = campaign.Food,
                ["hunterAssigned"] = campaign.HunterAssigned, ["questCommitted"] = campaign.QuestCommitted,
            },
            ["expectedEndOk"] = expectedOk,
            ["stills"] = stills,
            ["assets"] = assets.Dir,
        };
        File.WriteAllText(trialOut, JsonSerializer.Serialize(result, new JsonSerializerOptions { WriteIndented = true }));
        GD.Print($"[trial-godot] wrote {trialOut}: {frameMs.Count} frames over {secs:0.00}s, end week {campaign.Week} gold {campaign.Gold} food {campaign.Food}");
    }
}
