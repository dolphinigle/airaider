// THROWAWAY (E-0760, D-1103 point 3943). Nothing of this goes into v6.
using Godot;
using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;

public partial class Main : Control
{
    static readonly System.Net.Http.HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(5) };
    Label _text = null!; ColorRect _box = null!;
    string _server = "asking...", _picture = "", _save = "", _home = "http://127.0.0.1:8610";
    double _time, _worst; int _frames; bool _sent, _shot;

    public override void _Ready()
    {
        var dir = OS.GetExecutablePath().GetBaseDir();
        // A picture beside the game, opened by our own loader, never imported by Godot.
        var file = dir.PathJoin("packs/room.webp");
        var t0 = Time.GetTicksUsec();
        var image = Image.LoadFromFile(file);
        if (image != null)
        {
            AddChild(new TextureRect { Texture = ImageTexture.CreateFromImage(image), StretchMode = TextureRect.StretchModeEnum.KeepAspectCovered,
                ExpandMode = TextureRect.ExpandModeEnum.IgnoreSize, Size = new Vector2(1920, 1080) });
            _picture = $"yes, {image.GetWidth()} x {image.GetHeight()}, {(Time.GetTicksUsec() - t0) / 1000} ms";
        }
        else _picture = "NO";
        AddChild(new ColorRect { Color = new Color(0, 0, 0, 0.75f), Position = new Vector2(60, 60), Size = new Vector2(1250, 560) });
        _text = new Label { Position = new Vector2(100, 90) };
        _text.AddThemeFontSizeOverride("font_size", 34);
        AddChild(_text);
        AddChild(_box = new ColorRect { Color = Colors.Orange, Size = new Vector2(80, 80), Position = new Vector2(100, 900) });
        // A save: how often the test was started.
        var n = 0;
        if (FileAccess.FileExists("user://test.save")) { using var r = FileAccess.Open("user://test.save", FileAccess.ModeFlags.Read); int.TryParse(r.GetAsText(), out n); }
        using (var w = FileAccess.Open("user://test.save", FileAccess.ModeFlags.Write)) w?.StoreString((n + 1).ToString());
        _save = $"started {n + 1} times";
        var address = dir.PathJoin("home.txt");
        if (FileAccess.FileExists(address)) _home = FileAccess.GetFileAsString(address).Trim();
        Hello();
    }

    async void Hello()
    {
        try { _server = await Http.GetStringAsync(_home + "/hello"); }
        catch (Exception e) { _server = "NOT REACHED: " + e.Message; }
    }

    public override void _Process(double delta)
    {
        _time += delta; _frames++;
        if (_time > 1) _worst = Math.Max(_worst, delta);
        _box.Position = new Vector2(100 + (float)(Math.Sin(_time * 2) + 1) * 820, 900);
        _text.Text = "FORT MISFITS: TEST WINDOW (thrown away later)\n\n" +
            $"Runs on: {OS.GetName()} {OS.GetVersion()}\nGraphics: {RenderingServer.GetVideoAdapterName()}\n" +
            $"Pictures a second: {Engine.GetFramesPerSecond()}   slowest frame: {_worst * 1000:0} ms\n" +
            $"Our own picture loader: {_picture}\nSave: {_save}\nHome server: {_server}\n\nEsc closes the window.";
        if (!_sent && _time > 6) { _sent = true; Report(); }
        if (!_shot && _time > 4 && Array.IndexOf(OS.GetCmdlineUserArgs(), "--shot") >= 0)
        { _shot = true; GetViewport().GetTexture().GetImage().SavePng(OS.GetExecutablePath().GetBaseDir().PathJoin("shot.png")); }
        if (_time > 9 && Array.IndexOf(OS.GetCmdlineUserArgs(), "--shot") >= 0) GetTree().Quit();
    }

    async void Report()
    {
        var body = JsonSerializer.Serialize(new { os = OS.GetName() + " " + OS.GetVersion(), gpu = RenderingServer.GetVideoAdapterName(),
            fps = _frames / _time, worstMs = _worst * 1000, picture = _picture, save = _save, dotnet = System.Environment.Version.ToString() });
        try { await Http.PostAsync(_home + "/report", new StringContent(body, Encoding.UTF8, "application/json")); } catch { }
    }

    public override void _UnhandledInput(InputEvent e) { if (e.IsActionPressed("ui_cancel")) GetTree().Quit(); }
}
