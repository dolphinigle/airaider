// E-0440 smoke mode (HOLD_SMOKE=/abs/result.json): drives the rendered UI and checks what it shows.
// Input path: Godot InputEvents (mouse move/press/release at a control's on-screen centre, key presses
// with unicode text, mouse wheel) injected with Input.ParseInputEvent. They go through Godot's own GUI
// hit-testing and focus, exactly like device input, but they are NOT OS/X11-level pixel automation.
// No control is ever driven by emitting its signal; a click that misses is recorded as a failure.
using Godot;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;

namespace HoldGodot;

public partial class Main
{
    readonly List<Dictionary<string, object>> steps = new();
    readonly List<string> shots = new();
    string smokeBase;
    bool allOk = true;

    SignalAwaiter Frame() => ToSignal(GetTree(), SceneTree.SignalName.ProcessFrame);
    async Task Frames(int n) { for (int i = 0; i < n; i++) await Frame(); }

    Vector2 Screen(Control c) => GetViewport().GetScreenTransform() * c.GetGlobalRect().GetCenter();

    async Task MoveMouse(Vector2 at)
    {
        Input.ParseInputEvent(new InputEventMouseMotion { Position = at, GlobalPosition = at });
        await Frames(2);
    }

    async Task Click(Control c, Vector2? offset = null)
    {
        var at = Screen(c) + (offset ?? Vector2.Zero);
        await MoveMouse(at);
        Input.ParseInputEvent(new InputEventMouseButton { ButtonIndex = MouseButton.Left, Pressed = true, Position = at, GlobalPosition = at, ButtonMask = MouseButtonMask.Left });
        await Frame();
        Input.ParseInputEvent(new InputEventMouseButton { ButtonIndex = MouseButton.Left, Pressed = false, Position = at, GlobalPosition = at });
        await Frames(3);
    }

    async Task Press(Godot.Key k, char ch = '\0', bool ctrl = false)
    {
        Input.ParseInputEvent(new InputEventKey { Keycode = k, PhysicalKeycode = k, Unicode = ch, CtrlPressed = ctrl, Pressed = true });
        await Frame();
        Input.ParseInputEvent(new InputEventKey { Keycode = k, PhysicalKeycode = k, CtrlPressed = ctrl, Pressed = false });
        await Frame();
    }

    async Task Type(string text) { foreach (char ch in text) await Press((Godot.Key)char.ToUpperInvariant(ch), ch); await Frames(2); }

    async Task ClearSearch()
    {
        await Click(search);
        await Press(Godot.Key.A, '\0', true);       // select all
        await Press(Godot.Key.Backspace);
        await Frames(2);
    }

    void Shot(string suffix)
    {
        var img = GetViewport().GetTexture()?.GetImage();
        string path = smokeBase + suffix + ".png";
        if (img == null || img.IsEmpty()) { Check("screenshot " + suffix, false, "viewport image empty (headless renderer?)"); return; }
        img.SavePng(path);
        shots.Add(path);
    }

    void Check(string name, bool ok, string detail = "")
    {
        allOk &= ok;
        steps.Add(new() { ["check"] = name, ["ok"] = ok, ["detail"] = detail });
        GD.Print($"[smoke] {(ok ? "PASS" : "FAIL")} {name} {detail}");
    }

    // ---- independent expectations from the fixture file (not from the app's model)
    Dictionary<string, string> fxPost;
    int ExpectForecast(Dictionary<string, string> post, string good)
    {
        int made = 0;
        foreach (var r in hold.F.Rooms.Where(r => r.Good == good)) made += post.Values.Count(v => v == r.Id) * r.Rate;
        return made - hold.F.Demand[good];
    }
    static string Sg(int v) => v > 0 ? $"+{v}" : v < 0 ? $"-{-v}" : "±0";

    List<string> VisibleNames() => rows.Where(r => r.Btn.Visible).Select(r => r.C.Name).ToList();
    Row RowOf(string id) => rows.First(r => r.C.Id == id);
    RoomTile TileOf(string id) => tiles.First(t => t.Def.Id == id);

    void CheckShown(string label, Dictionary<string, string> post)
    {
        var bad = new List<string>();
        foreach (var g in hold.F.Goods)
        {
            string want = $"{Sg(ExpectForecast(post, g))}/wk";
            if (stockChips[g].change.Text != want) bad.Add($"{g} shows '{stockChips[g].change.Text}' want '{want}'");
        }
        foreach (var t in tiles)
        {
            int n = post.Values.Count(v => v == t.Def.Id);
            if (t.Occ.Text != $"{n}/{t.Def.Capacity}") bad.Add($"{t.Def.Id} occ '{t.Occ.Text}' want {n}/{t.Def.Capacity}");
            if (t.Out.Text != $"+{n * t.Def.Rate} {t.Def.Good}") bad.Add($"{t.Def.Id} out '{t.Out.Text}'");
            if (t.Sprites.Count != n) bad.Add($"{t.Def.Id} sprites {t.Sprites.Count} want {n}");
        }
        foreach (var c in hold.F.Crew)
            if (hold.Posting[c.Id] != post[c.Id]) bad.Add($"{c.Id} posted '{hold.Posting[c.Id]}' want '{post[c.Id]}'");
        Check(label + ": header, rooms and postings match", bad.Count == 0, string.Join("; ", bad));
    }

    async void RunSmoke(string resultPath)
    {
        smokeBase = resultPath.EndsWith(".json") ? resultPath[..^5] : resultPath;
        var t0 = Time.GetTicksMsec();
        try { await Smoke(); }
        catch (Exception e) { Check("exception", false, e.ToString()); }
        var result = new Dictionary<string, object>
        {
            ["engine"] = $"Godot {Engine.GetVersionInfo()["string"]} .NET, C#",
            ["renderer"] = RenderingServer.GetVideoAdapterName() + " / " + DisplayServer.GetName(),
            ["viewport"] = new[] { GetViewportRect().Size.X, GetViewportRect().Size.Y },
            ["input_path"] = "Godot InputEvents injected with Input.ParseInputEvent at each control's on-screen centre (mouse move/press/release, key presses with unicode, mouse wheel); through Godot GUI hit-testing and focus; not OS-level pixel automation; no signal emission",
            ["pass"] = allOk,
            ["checks"] = steps,
            ["screenshots"] = shots,
            ["ms"] = Time.GetTicksMsec() - t0,
        };
        File.WriteAllText(resultPath, JsonSerializer.Serialize(result, new JsonSerializerOptions { WriteIndented = true }));
        GD.Print($"[smoke] {(allOk ? "ALL PASS" : "FAILED")} -> {resultPath}");
        GetTree().Quit(allOk ? 0 : 1);
    }

    async Task Smoke()
    {
        await Frames(30);
        var neutral = GetViewport().GetScreenTransform() * new Vector2(300, 30);
        await MoveMouse(neutral);
        await Frames(10);
        Shot("");   // before any interaction: <result>.png

        fxPost = hold.F.Crew.ToDictionary(c => c.Id, c => c.Room ?? "");
        var post = new Dictionary<string, string>(fxPost);
        var iona = hold.F.Crew.FirstOrDefault(c => c.Name == "Iona");
        var farm = hold.F.Rooms.FirstOrDefault(r => r.Id == "farm");
        if (iona == null || farm == null || hold.Room("hunterslodge") == null) { Check("fixture has Iona, farm and hunterslodge", false); return; }

        Check("initial: Hunter's Lodge selected, no person selected", selRoom == "hunterslodge" && selPerson == null && selLabel.Text == "No one selected", $"room={selRoom} person={selPerson}");
        Check("initial: Iona is free", fxPost[iona.Id] == "" && RowOf(iona.Id).Posting.Text == "Available");
        CheckShown("initial", post);
        CheckLayout("initial");

        // 1. search 'Iona'
        await Click(search);
        Check("click focuses search field", search.HasFocus());
        await Type("Iona");
        var vis = VisibleNames();
        Check("search 'Iona' shows only Iona", search.Text == "Iona" && vis.SequenceEqual(new[] { "Iona" }), $"text='{search.Text}' visible=[{string.Join(",", vis)}]");

        // 2. filter Available
        await Click(availBtn);
        vis = VisibleNames();
        Check("Available filter on, combined with search", availBtn.ButtonPressed && onlyAvailable && vis.SequenceEqual(new[] { "Iona" }), $"visible=[{string.Join(",", vis)}]");

        // 3. select Iona, assign to Hunter's Lodge
        await Click(RowOf(iona.Id).Btn);
        Check("click Iona row selects her", selPerson == iona.Id && selLabel.Text.StartsWith("Selected: Iona"), selLabel.Text);
        Check("Assign enabled for Iona -> Hunter's Lodge", !assignBtn.Disabled, hintLabel.Text);
        await Click(assignBtn);
        post[iona.Id] = "hunterslodge";
        CheckShown("assign Iona to Hunter's Lodge", post);
        Check("Iona leaves the Available list but stays selected", !RowOf(iona.Id).Btn.Visible && selPerson == iona.Id && emptyLabel.Visible);
        Check("lodge detail shows 2 of 3", detailOcc.Text.StartsWith("2 of 3") && detailNames.Text.Contains("Iona"), $"{detailOcc.Text} | {detailNames.Text}");
        await MoveMouse(neutral); await Frames(4);
        Shot("-1-assigned");

        // 4. transfer Iona to Farm: click the Farm tile through its sprites (centre of the tile), then Assign
        var farmTile = TileOf("farm");
        await Click(farmTile.Btn, new Vector2(0, 10));
        Check("click on Farm tile (over worker sprites) selects Farm", selRoom == "farm" && detailName.Text == farm.Name, $"room={selRoom}");
        await Click(assignBtn);
        post[iona.Id] = "farm";
        CheckShown("transfer Iona to Farm", post);
        Check("Farm now full", farmTile.Occ.Text == $"{farm.Capacity}/{farm.Capacity}" && detailOcc.Text.Contains("full"), detailOcc.Text);
        await MoveMouse(neutral); await Frames(4);
        Shot("-2-transferred");

        // 5. a full room cannot take a worker: select Joss (free), try to assign to full Farm
        var joss = hold.F.Crew.FirstOrDefault(c => fxPost[c.Id] == "" && c.Id != iona.Id);
        if (joss != null)
        {
            await ClearSearch();
            await Type(joss.Name);
            await Click(RowOf(joss.Id).Btn);
            Check($"select {joss.Name}", selPerson == joss.Id);
            Check("Assign disabled on the full Farm, with the reason shown", assignBtn.Disabled && hintLabel.Text.Contains("full"), hintLabel.Text);
            await Click(assignBtn);
            CheckShown("clicking Assign on a full room changes nothing", post);
        }

        // 6. release Iona
        await ClearSearch();
        await Type("Iona");
        await Click(allBtn);
        Check("All filter shows posted Iona again", !onlyAvailable && VisibleNames().SequenceEqual(new[] { "Iona" }) && RowOf(iona.Id).Posting.Text == farm.Name, RowOf(iona.Id).Posting.Text);
        await Click(RowOf(iona.Id).Btn);
        Check("re-select Iona", selPerson == iona.Id);
        await Click(releaseBtn);
        post[iona.Id] = "";
        CheckShown("release Iona", post);
        Check("Iona shows Available; Release now disabled", RowOf(iona.Id).Posting.Text == "Available" && releaseBtn.Disabled);

        // 7. reset
        await Click(availBtn);   // leave a filter on, to prove Reset clears it
        await Click(resetBtn);
        CheckShown("reset restores the fixture", fxPost);
        Check("reset clears search, filter and selection; selects Hunter's Lodge",
              search.Text == "" && query == "" && allBtn.ButtonPressed && !onlyAvailable && selPerson == null && selRoom == "hunterslodge" && VisibleNames().Count == hold.F.Crew.Count,
              $"q='{search.Text}' all={allBtn.ButtonPressed} person={selPerson} room={selRoom} visible={VisibleNames().Count}");
        Check("default order is fixture order", VisibleNames().SequenceEqual(hold.F.Crew.Select(c => c.Name)));

        // 8. last roster row reachable with the mouse wheel and fully visible
        var over = Screen(scroll);
        for (int i = 0; i < 40 && scroll.ScrollVertical < scroll.GetVScrollBar().MaxValue - scroll.GetVScrollBar().Page - 1; i++)
        {
            Input.ParseInputEvent(new InputEventMouseButton { ButtonIndex = MouseButton.WheelDown, Pressed = true, Position = over, GlobalPosition = over, Factor = 1 });
            Input.ParseInputEvent(new InputEventMouseButton { ButtonIndex = MouseButton.WheelDown, Pressed = false, Position = over, GlobalPosition = over, Factor = 1 });
            await Frames(2);
        }
        await Frames(4);
        var last = rows.Last().Btn.GetGlobalRect();
        var view = scroll.GetGlobalRect();
        Check("mouse wheel scrolls the roster to the last person, fully visible", last.Position.Y >= view.Position.Y - 0.5f && last.End.Y <= view.End.Y + 0.5f,
              $"last={last} view={view} scroll={scroll.ScrollVertical}");
        await MoveMouse(neutral); await Frames(4);
        Shot("-3-reset-scrolled");
        CheckLayout("after reset");
    }

    void CheckLayout(string when)
    {
        var vp = GetViewportRect();
        var bad = new List<string>();
        void In(Control c, string name) { var r = c.GetGlobalRect(); if (!c.IsVisibleInTree() || r.Position.X < 0 || r.Position.Y < 0 || r.End.X > vp.Size.X + 0.5f || r.End.Y > vp.Size.Y + 0.5f || r.Size.X < 8) bad.Add($"{name} {r}"); }
        foreach (var (c, n) in new (Control, string)[] { (search, "search"), (allBtn, "All"), (availBtn, "Available"), (assignBtn, "Assign"), (releaseBtn, "Release"), (resetBtn, "Reset"), (scroll, "roster"), (hintLabel, "hint") }) In(c, n);
        foreach (var t in tiles)
        {
            In(t.Btn, t.Def.Id);
            if (t.Btn.Size.Y < 150) bad.Add($"{t.Def.Id} short {t.Btn.Size}");
            // worker sprites stay inside the band between the name plate and the output plate
            foreach (var b in t.Sprites)
            {
                var r = new Rect2(b.Rect.Position.X, b.BaseY - 3, b.Rect.Size);
                if (r.Position.X < 0 || r.Position.Y < 0 || r.End.X > t.Layer.Size.X || r.End.Y > t.Layer.Size.Y || b.Rect.Size.Y < 60) bad.Add($"{t.Def.Id} sprite {r} layer {t.Layer.Size}");
            }
        }
        var t0 = tiles[0];
        Check($"room tile {t0.Btn.Size.X:0}x{t0.Btn.Size.Y:0}, sprite band {t0.Layer.Size.Y:0}px, mine sprites {TileOf("mine").Sprites.FirstOrDefault()?.Rect.Size.Y:0}px tall", true);
        // the button text must fit its button
        foreach (var b in new[] { assignBtn, releaseBtn, resetBtn, allBtn, availBtn })
        {
            var font = b.GetThemeFont("font"); int fs = b.GetThemeFontSize("font_size");
            float w = font.GetStringSize(b.Text, HorizontalAlignment.Left, -1, fs).X;
            if (w > b.Size.X - 8) bad.Add($"'{b.Text}' text {w:0} > button {b.Size.X:0}");
        }
        Check($"layout {when}: controls and 12 rooms inside 1280x720, labels unclipped", bad.Count == 0 && tiles.Count == 12, string.Join("; ", bad));
    }
}
