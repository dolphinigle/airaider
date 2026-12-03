// Loads the trial art from ../raw/assets (or TRIAL_ASSETS) plus fixture.json and anchors.json.
using Godot;
using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;

namespace TrialGodot;

public sealed class PoseFrame
{
    public string Pose;
    public Texture2D Tex;
    public Vector2I Size;
    /// Pixel in the frame that sits on the actor's ground point: the centre of the body cell
    /// (attack frames span two cells, body in the first) and the lowest opaque row.
    public Vector2 Root;
    public float Top;         // highest opaque row
    public Vector2? Grip, Tip, Head;
}

public sealed class ActorArt
{
    public string Name;
    public Dictionary<string, PoseFrame> Poses = new();
    public Vector2 Home;      // x, ground from the fixture
    public float Height;      // on-screen height of the full frame
    public int Flip = 1;      // -1 when the art must be mirrored to face the opponent

    /// Scale preserved by frame height: every pose frame maps its full height to Height.
    public float ScaleOf(PoseFrame f) => Height / f.Size.Y;

    /// Map a frame pixel to world space for an actor standing at pos.
    public Vector2 ToWorld(PoseFrame f, Vector2 px, Vector2 pos)
    {
        float s = ScaleOf(f);
        return pos + new Vector2((px.X - f.Root.X) * s * Flip, (px.Y - f.Root.Y) * s);
    }
}

public sealed class Assets
{
    public string Dir;
    public Texture2D Hall;
    public Vector2I HallSize;
    public ActorArt Brann, Orc;
    public int Width = 1280, Height = 720;
    public double BeatSeconds = 1.5;
    public string[] Beats;
    public Dictionary<string, int> Particles = new();
    public int Week, Gold, Food, Wages, QuestPay, HuntFood;

    public static string ResolveDir()
    {
        string env = OS.GetEnvironment("TRIAL_ASSETS");
        if (!string.IsNullOrEmpty(env)) return env;
        string proj = ProjectSettings.GlobalizePath("res://");
        if (!string.IsNullOrEmpty(proj) && Directory.Exists(Path.Combine(proj, "../raw/assets")))
            return Path.GetFullPath(Path.Combine(proj, "../raw/assets"));
        // exported binary: look next to the executable
        string exe = Path.GetDirectoryName(OS.GetExecutablePath());
        foreach (var c in new[] { "assets", "../raw/assets", "../../raw/assets" })
            if (Directory.Exists(Path.Combine(exe, c))) return Path.GetFullPath(Path.Combine(exe, c));
        throw new Exception("trial assets not found; set TRIAL_ASSETS=/abs/path/to/raw/assets");
    }

    static Texture2D LoadTex(string path, out Image img)
    {
        img = Image.LoadFromFile(path);
        if (img == null || img.IsEmpty()) throw new Exception("cannot load " + path);
        var tex = img.Duplicate() as Image;
        tex.GenerateMipmaps();
        return ImageTexture.CreateFromImage(tex);
    }

    static Vector2? Pt(JsonElement e, string key)
    {
        if (!e.TryGetProperty(key, out var a)) return null;
        return new Vector2(a[0].GetSingle(), a[1].GetSingle());
    }

    public static Assets Load()
    {
        var a = new Assets { Dir = ResolveDir() };
        string fixturePath = Path.Combine(a.Dir, "fixture.json");
        if (!File.Exists(fixturePath)) fixturePath = Path.GetFullPath(Path.Combine(a.Dir, "../../fixture.json"));
        using var fx = JsonDocument.Parse(File.ReadAllText(fixturePath));
        var f = fx.RootElement;
        a.Width = f.GetProperty("width").GetInt32();
        a.Height = f.GetProperty("height").GetInt32();
        a.BeatSeconds = f.GetProperty("beatSeconds").GetDouble();
        var beats = new List<string>();
        foreach (var b in f.GetProperty("beats").EnumerateArray()) beats.Add(b.GetString());
        a.Beats = beats.ToArray();
        foreach (var p in f.GetProperty("particles").EnumerateObject()) a.Particles[p.Name] = p.Value.GetInt32();
        var c = f.GetProperty("company");
        a.Week = c.GetProperty("week").GetInt32(); a.Gold = c.GetProperty("gold").GetInt32();
        a.Food = c.GetProperty("food").GetInt32(); a.Wages = c.GetProperty("wages").GetInt32();
        a.QuestPay = c.GetProperty("questPay").GetInt32(); a.HuntFood = c.GetProperty("huntFood").GetInt32();

        using var an = JsonDocument.Parse(File.ReadAllText(Path.Combine(a.Dir, "anchors.json")));
        a.Hall = LoadTex(Path.Combine(a.Dir, "hall.png"), out var hallImg);
        a.HallSize = hallImg.GetSize();

        foreach (var actor in f.GetProperty("actors").EnumerateArray())
        {
            string name = actor.GetProperty("name").GetString();
            string key = name.ToLowerInvariant();
            var art = new ActorArt
            {
                Name = name,
                Home = new Vector2(actor.GetProperty("x").GetSingle(), actor.GetProperty("ground").GetSingle()),
                Height = actor.GetProperty("height").GetSingle(),
            };
            var meta = an.RootElement.GetProperty(key);
            float cellW = 0;
            foreach (var pose in new[] { "idle", "windup", "attack", "hurt" })
            {
                var tex = LoadTex(Path.Combine(a.Dir, $"{key}-{pose}.png"), out var img);
                var m = meta.GetProperty(pose);
                var size = img.GetSize();
                if (pose == "idle") cellW = size.X;
                Rect2I used = img.GetUsedRect();
                art.Poses[pose] = new PoseFrame
                {
                    Pose = pose, Tex = tex, Size = size,
                    Root = new Vector2(cellW * 0.5f, used.End.Y),
                    Top = used.Position.Y,
                    Grip = Pt(m, "grip"), Tip = Pt(m, "tip"), Head = Pt(m, "head"),
                };
            }
            if (key == "brann") a.Brann = art; else a.Orc = art;
        }
        // Facing from metadata: the attack frame's tip lies on the side the art faces.
        // Each actor must face the other one; mirror when it does not.
        foreach (var (me, other) in new[] { (a.Brann, a.Orc), (a.Orc, a.Brann) })
        {
            var atk = me.Poses["attack"];
            int artFacing = Math.Sign(atk.Tip.Value.X - atk.Grip.Value.X);
            int wanted = Math.Sign(other.Home.X - me.Home.X);
            me.Flip = artFacing == wanted ? 1 : -1;
        }
        return a;
    }
}
