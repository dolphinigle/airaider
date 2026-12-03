// The fight scene: hall, two actors, eight effect recipes on a fixed 1.5 s beat clock.
// Lives inside the scene SubViewport; knows nothing of the campaign.
using Godot;
using System;
using System.Collections.Generic;
using System.Linq;

namespace TrialGodot;

public sealed class ActorView
{
    public ActorArt Art;
    public Sprite2D Sprite;
    public ShaderMaterial Mat;
    public string Pose = "idle";
    public Vector2 Offset;
    public float Flash, TintAmount, Aura;
    public Color FlashColor = Colors.White, Tint = Colors.White, AuraColor = Colors.Red;

    public Vector2 Pos => Art.Home + Offset;
    public PoseFrame Frame => Art.Poses[Pose];
    float BodyH => (Art.Poses["idle"].Root.Y - Art.Poses["idle"].Top) * Art.ScaleOf(Art.Poses["idle"]);
    public Vector2 Chest => Pos + new Vector2(0, -BodyH * 0.6f);
    public Vector2 HeadTop => Pos + new Vector2(0, -BodyH * 0.92f);
    public Vector2 BodySize => new(BodyH * 0.55f, BodyH);

    public void SetPose(string p)
    {
        Pose = p;
        var f = Frame;
        float s = Art.ScaleOf(f);
        Sprite.Texture = f.Tex;
        Sprite.Offset = -f.Root;
        Sprite.Scale = new Vector2(s * Art.Flip, s);
    }

    public void Sync()
    {
        Sprite.Position = Pos;
        Mat.SetShaderParameter("flash", Flash);
        Mat.SetShaderParameter("flash_color", FlashColor);
        Mat.SetShaderParameter("tint_amount", TintAmount);
        Mat.SetShaderParameter("tint_color", Tint);
        Mat.SetShaderParameter("aura", Aura);
        Mat.SetShaderParameter("aura_color", AuraColor);
    }

    /// World position of a metadata point of a given pose frame, standing at the current position.
    public Vector2? PointOf(string pose, string which)
    {
        var f = Art.Poses[pose];
        Vector2? px = which switch { "grip" => f.Grip, "tip" => f.Tip, "head" => f.Head, _ => null };
        return px.HasValue ? Art.ToWorld(f, px.Value, Pos) : null;
    }

    /// Weapon point on the current frame with fallbacks (head -> tip -> grip -> chest).
    public Vector2 Weapon(string which)
    {
        foreach (var w in which == "head" ? new[] { "head", "tip", "grip" } : which == "tip" ? new[] { "tip", "head", "grip" } : new[] { "grip" })
        {
            var p = PointOf(Pose, w);
            if (p.HasValue) return p.Value;
        }
        return Chest;
    }
}

public sealed class Recipe
{
    public string Name;
    public bool BrannAttacks;
    public Color Glow;
    public float StrikeAt;   // attacker switches to the attack frame
    public float Lunge;
    public float Shake;
    public float HitStop;
    public Color Flash;
    public Color LightColor;
    public float LightEnergy;
    public bool TargetHurt = true;
}

public partial class Battle : Node2D
{
    public const float Impact = 0.62f, AtkEnd = 0.95f, HurtEnd = 1.1f;

    public event Action<int, string> BeatStarted;
    public event Action<int, string> ImpactHit;
    public event Action<int> LoopCompleted;
    public event Action Finished;

    public double Clock;
    public bool Fighting;
    public int LoopsTarget, LoopsDone, BeatIndex;
    public float ScreenFlash;
    public Color ScreenFlashColor = Colors.White;
    public string Quality = "high";
    public int Budget;
    public readonly Dictionary<string, SortedSet<string>> Coverage = new();
    public readonly Dictionary<string, int> BeatPlays = new();
    public readonly Dictionary<string, int> BeatParticles = new();
    public Recipe[] Recipes;

    Assets A;
    double beatSec;
    int absBeat;
    bool impactDone;
    double hitStopUntil = -1;
    double animTime;
    float shakeAmp;
    Vector2 impactPos;
    readonly RandomNumberGenerator rng = new();

    ActorView brann, orc;
    Camera2D cam;
    Parallax2D bgLayer, farLayer, nearLayer;
    readonly List<Emitter> emitters = new();
    Node2D fxRoot;
    PointLight2D fxLight, stormLight, torchL, torchR;
    ColorRect haze, ward;
    ShaderMaterial hazeMat, wardMat;
    Line2D glowLine, glowCore, boltGlow, boltCore, boltBranch, chargeArc;
    Sprite2D glowTip, projectile, projectileShard;
    MeshInstance2D ribbon;
    ArrayMesh ribbonMesh;
    readonly List<(Vector2 inner, Vector2 outer, double t)> ribbonSamples = new();
    float lastArcS = -1;
    readonly Sprite2D[] scorches = new Sprite2D[3];
    readonly double[] scorchBorn = { -99, -99, -99 };
    int scorchNext;
    double boltRegenAt;

    public void Setup(Assets assets, string quality, float pixelDensity)
    {
        A = assets;
        beatSec = A.BeatSeconds;
        rng.Seed = 438;
        Recipes = BuildRecipes();
        BuildScene();
        cam.Zoom = Vector2.One * pixelDensity;
        SetQuality(quality);
        StopFight();
    }

    Recipe[] BuildRecipes()
    {
        var all = new Dictionary<string, Recipe>
        {
            ["fire slash"] = new() { BrannAttacks = true, Glow = new Color(1f, 0.55f, 0.15f), StrikeAt = 0.52f, Lunge = 110, Shake = 9, HitStop = 0.07f, Flash = new Color(1f, 0.75f, 0.4f), LightColor = new Color(1f, 0.55f, 0.2f), LightEnergy = 0.8f },
            ["fire axe"] = new() { BrannAttacks = false, Glow = new Color(1f, 0.45f, 0.1f), StrikeAt = 0.52f, Lunge = 110, Shake = 11, HitStop = 0.08f, Flash = new Color(1f, 0.7f, 0.35f), LightColor = new Color(1f, 0.5f, 0.15f), LightEnergy = 0.85f },
            ["frost shot"] = new() { BrannAttacks = true, Glow = new Color(0.55f, 0.85f, 1f), StrikeAt = 0.36f, Lunge = 15, Shake = 6, HitStop = 0.06f, Flash = new Color(0.8f, 0.95f, 1f), LightColor = new Color(0.5f, 0.8f, 1f), LightEnergy = 0.7f },
            ["spirit ward"] = new() { BrannAttacks = false, Glow = new Color(0.9f, 0.9f, 0.8f), StrikeAt = 0.52f, Lunge = 55, Shake = 7, HitStop = 0.07f, Flash = new Color(0.6f, 1f, 1f), LightColor = new Color(0.4f, 0.9f, 1f), LightEnergy = 0.6f, TargetHurt = false },
            ["storm bolt"] = new() { BrannAttacks = true, Glow = new Color(0.7f, 0.8f, 1f), StrikeAt = 0.5f, Lunge = 10, Shake = 14, HitStop = 0.08f, Flash = new Color(0.9f, 0.95f, 1f), LightColor = new Color(0.7f, 0.8f, 1f), LightEnergy = 1.1f },
            ["heavy chop"] = new() { BrannAttacks = false, Glow = new Color(1f, 0.95f, 0.85f), StrikeAt = 0.54f, Lunge = 115, Shake = 22, HitStop = 0.14f, Flash = new Color(1f, 1f, 1f), LightColor = new Color(1f, 0.85f, 0.6f), LightEnergy = 0.5f },
            ["poison hit"] = new() { BrannAttacks = true, Glow = new Color(0.45f, 1f, 0.3f), StrikeAt = 0.52f, Lunge = 110, Shake = 8, HitStop = 0.07f, Flash = new Color(0.7f, 1f, 0.5f), LightColor = new Color(0.4f, 1f, 0.3f), LightEnergy = 0.6f },
            ["elite aura"] = new() { BrannAttacks = false, Glow = new Color(1f, 0.2f, 0.35f), StrikeAt = 0.52f, Lunge = 110, Shake = 12, HitStop = 0.09f, Flash = new Color(1f, 0.5f, 0.6f), LightColor = new Color(1f, 0.2f, 0.35f), LightEnergy = 0.7f },
        };
        return A.Beats.Select(n => { var r = all[n]; r.Name = n; return r; }).ToArray();
    }

    static ShaderMaterial ShaderMat(string file) => new() { Shader = GD.Load<Shader>("res://shaders/" + file) };

    static CanvasItemMaterial AddMat() => new()
    {
        BlendMode = CanvasItemMaterial.BlendModeEnum.Add,
        LightMode = CanvasItemMaterial.LightModeEnum.Unshaded,
    };

    ActorView MakeActor(ActorArt art)
    {
        var mat = ShaderMat("actor.gdshader");
        var sp = new Sprite2D { Centered = false, Material = mat, ZIndex = 0, LightMask = 1, Modulate = new Color(0.85f, 0.83f, 0.86f) };
        fxRoot.AddChild(sp);
        var v = new ActorView { Art = art, Sprite = sp, Mat = mat };
        v.SetPose("idle");
        v.Sync();
        return v;
    }

    Line2D MakeLine(float width, Color c, int z)
    {
        var l = new Line2D
        {
            Width = width, DefaultColor = c, ZIndex = z, Material = AddMat(), LightMask = 0,
            JointMode = Line2D.LineJointMode.Round, BeginCapMode = Line2D.LineCapMode.Round, EndCapMode = Line2D.LineCapMode.Round,
            Antialiased = false, Visible = false,
        };
        fxRoot.AddChild(l);
        return l;
    }

    PointLight2D MakeLight(Color c, float scale, float energy)
    {
        var l = new PointLight2D { Texture = FxTextures.LightRadial, TextureScale = scale, Color = c, Energy = energy, RangeItemCullMask = 1 };
        fxRoot.AddChild(l);
        return l;
    }

    void BuildScene()
    {
        cam = new Camera2D { Position = new Vector2(A.Width / 2f, A.Height / 2f), Enabled = true };
        AddChild(cam);

        // Background on its own parallax layer, oversized so sway/shake never shows an edge.
        bgLayer = new Parallax2D { ScrollScale = new Vector2(0.85f, 0.85f) };
        AddChild(bgLayer);
        float cover = Math.Max((float)A.Width / A.HallSize.X, (float)A.Height / A.HallSize.Y) * 1.07f;
        bgLayer.AddChild(new Sprite2D
        {
            Texture = A.Hall, Centered = true, Position = new Vector2(A.Width / 2f, A.Height / 2f),
            Scale = new Vector2(cover, cover), ZIndex = -10, LightMask = 1, Modulate = new Color(0.6f, 0.58f, 0.64f),
        });
        farLayer = new Parallax2D { ScrollScale = new Vector2(0.6f, 0.6f) };
        AddChild(farLayer);

        fxRoot = new Node2D();
        AddChild(fxRoot);

        for (int i = 0; i < scorches.Length; i++)
        {
            scorches[i] = new Sprite2D { Texture = FxTextures.Scorch, ZIndex = -5, Visible = false, LightMask = 1, Modulate = new Color(0.06f, 0.03f, 0.02f, 0f) };
            fxRoot.AddChild(scorches[i]);
        }

        brann = MakeActor(A.Brann);
        orc = MakeActor(A.Orc);

        // True background displacement: samples the screen texture already drawn below it.
        hazeMat = ShaderMat("haze.gdshader");
        hazeMat.SetShaderParameter("noise_tex", FxTextures.Noise);
        haze = new ColorRect { Size = new Vector2(320, 400), ZIndex = 5, Material = hazeMat, Visible = false, MouseFilter = Control.MouseFilterEnum.Ignore };
        fxRoot.AddChild(haze);

        wardMat = ShaderMat("ward.gdshader");
        ward = new ColorRect { Size = new Vector2(330, 420), ZIndex = 4, Material = wardMat, Visible = false, MouseFilter = Control.MouseFilterEnum.Ignore };
        fxRoot.AddChild(ward);

        glowLine = MakeLine(18, Colors.White, 6);
        glowCore = MakeLine(5, Colors.White, 6);
        glowTip = new Sprite2D { Texture = FxTextures.Dot, Material = AddMat(), ZIndex = 6, Scale = new Vector2(1.6f, 1.6f), Visible = false, LightMask = 0 };
        fxRoot.AddChild(glowTip);

        ribbonMesh = new ArrayMesh();
        ribbon = new MeshInstance2D { Mesh = ribbonMesh, Texture = FxTextures.Ribbon, Material = AddMat(), ZIndex = 6, LightMask = 0 };
        fxRoot.AddChild(ribbon);

        projectile = new Sprite2D { Texture = FxTextures.Dot, Material = AddMat(), ZIndex = 7, Scale = new Vector2(1.1f, 1.1f), Visible = false, LightMask = 0, Modulate = new Color(0.75f, 0.95f, 1f) };
        projectileShard = new Sprite2D { Texture = FxTextures.Shard, Material = AddMat(), Scale = new Vector2(1.2f, 1.6f), LightMask = 0 };
        projectile.AddChild(projectileShard);
        fxRoot.AddChild(projectile);

        boltGlow = MakeLine(26, new Color(0.45f, 0.55f, 1f, 0.45f), 8);
        boltCore = MakeLine(5, new Color(1f, 1f, 1f, 1f), 8);
        boltBranch = MakeLine(3, new Color(0.8f, 0.85f, 1f, 0.9f), 8);
        chargeArc = MakeLine(3, new Color(0.75f, 0.85f, 1f, 1f), 8);

        torchL = MakeLight(new Color(1f, 0.6f, 0.3f), 3.2f, 0.55f);
        torchL.Position = new Vector2(170, 260);
        torchR = MakeLight(new Color(1f, 0.6f, 0.3f), 3.2f, 0.55f);
        torchR.Position = new Vector2(1110, 260);
        fxLight = MakeLight(Colors.White, 2.6f, 0f);
        stormLight = MakeLight(new Color(0.7f, 0.8f, 1f), 6f, 0f);

        nearLayer = new Parallax2D { ScrollScale = new Vector2(1.3f, 1.3f) };
        AddChild(nearLayer);
    }

    // ---------------------------------------------------------------- particles

    Emitter Add(string name, int beat, bool burst, float frac, Func<Vector2> anchor, Node parent,
        Texture2D tex, bool flipbook, float life, Gradient ramp, Action<ParticleProcessMaterial> cfg,
        bool additive = true, float explosiveness = 0f, bool local = false, int z = 7)
    {
        int amount = Math.Max(1, (int)MathF.Round(Budget * frac));
        var node = Emitter.Make(tex, flipbook, amount, life, ramp, cfg, additive, burst, burst ? explosiveness : 0f, local);
        node.ZIndex = z;
        (parent ?? fxRoot).AddChild(node);
        var e = new Emitter { Name = name, Beat = beat, Burst = burst, Fraction = frac, Anchor = anchor, Node = node };
        emitters.Add(e);
        return e;
    }

    public void SetQuality(string q)
    {
        if (!A.Particles.ContainsKey(q)) q = "high";
        Quality = q;
        Budget = A.Particles[q];
        foreach (var e in emitters) e.Node.QueueFree();
        emitters.Clear();
        BuildEmitters();
        // Make each beat's emitters plus the weather add up to exactly the budget.
        int weather = emitters.Where(e => e.Beat < 0).Sum(e => e.Node.Amount);
        BeatParticles.Clear();
        for (int b = 0; b < Recipes.Length; b++)
        {
            var mine = emitters.Where(e => e.Beat == b).ToList();
            int sum = weather + mine.Sum(e => e.Node.Amount);
            var big = mine.OrderByDescending(e => e.Node.Amount).First();
            big.Node.Amount = Math.Max(1, big.Node.Amount + (Budget - sum));
            BeatParticles[Recipes[b].Name] = weather + mine.Sum(e => e.Node.Amount);
        }
        if (Fighting) StartBeatEmitters(BeatIndex);
    }

    static ParticleProcessMaterial Dir(ParticleProcessMaterial m, float x, float y, float spread, float vmin, float vmax)
    {
        m.Direction = new Vector3(x, y, 0); m.Spread = spread; m.InitialVelocityMin = vmin; m.InitialVelocityMax = vmax;
        return m;
    }

    void BuildEmitters()
    {
        var G = (Func<(float, Color)[], Gradient>)(s => FxTextures.Grad(s));
        var fire = G(new[] { (0f, new Color(1f, 0.95f, 0.7f, 0f)), (0.08f, new Color(1f, 0.85f, 0.4f, 1f)), (0.4f, new Color(1f, 0.45f, 0.1f, 0.9f)), (0.75f, new Color(0.7f, 0.12f, 0.03f, 0.5f)), (1f, new Color(0.2f, 0.02f, 0f, 0f)) });
        var fireBall = G(new[] { (0f, new Color(1f, 0.9f, 0.6f, 0f)), (0.08f, new Color(1f, 0.75f, 0.35f, 0.7f)), (0.4f, new Color(1f, 0.4f, 0.08f, 0.6f)), (0.75f, new Color(0.6f, 0.1f, 0.02f, 0.35f)), (1f, new Color(0.2f, 0.02f, 0f, 0f)) });
        var ember = G(new[] { (0f, new Color(1f, 0.9f, 0.5f, 1f)), (0.6f, new Color(1f, 0.4f, 0.1f, 0.8f)), (1f, new Color(0.6f, 0.1f, 0f, 0f)) });
        var frost = G(new[] { (0f, new Color(0.9f, 1f, 1f, 1f)), (0.5f, new Color(0.45f, 0.8f, 1f, 0.8f)), (1f, new Color(0.2f, 0.4f, 1f, 0f)) });
        var mist = G(new[] { (0f, new Color(0.7f, 0.9f, 1f, 0f)), (0.2f, new Color(0.6f, 0.85f, 1f, 0.35f)), (1f, new Color(0.4f, 0.6f, 1f, 0f)) });
        var spirit = G(new[] { (0f, new Color(0.5f, 1f, 1f, 0f)), (0.3f, new Color(0.4f, 0.95f, 1f, 0.9f)), (1f, new Color(0.2f, 0.5f, 1f, 0f)) });
        var storm = G(new[] { (0f, new Color(1f, 1f, 1f, 1f)), (0.4f, new Color(0.6f, 0.75f, 1f, 0.9f)), (1f, new Color(0.3f, 0.4f, 1f, 0f)) });
        var rain = G(new[] { (0f, new Color(0.6f, 0.7f, 0.9f, 0f)), (0.15f, new Color(0.7f, 0.8f, 1f, 0.45f)), (1f, new Color(0.6f, 0.7f, 0.9f, 0.3f)) });
        var dust = G(new[] { (0f, new Color(0.45f, 0.4f, 0.35f, 0f)), (0.15f, new Color(0.5f, 0.45f, 0.38f, 0.75f)), (1f, new Color(0.4f, 0.36f, 0.3f, 0f)) });
        var spark = G(new[] { (0f, new Color(1f, 1f, 0.85f, 1f)), (0.5f, new Color(1f, 0.8f, 0.4f, 0.9f)), (1f, new Color(1f, 0.4f, 0.1f, 0f)) });
        var poison = G(new[] { (0f, new Color(0.6f, 1f, 0.3f, 0f)), (0.2f, new Color(0.45f, 1f, 0.25f, 0.9f)), (1f, new Color(0.2f, 0.6f, 0.1f, 0f)) });
        var elite = G(new[] { (0f, new Color(1f, 0.4f, 0.6f, 0f)), (0.2f, new Color(1f, 0.2f, 0.3f, 0.9f)), (0.7f, new Color(0.6f, 0.1f, 0.8f, 0.6f)), (1f, new Color(0.2f, 0f, 0.4f, 0f)) });
        var mote = G(new[] { (0f, new Color(1f, 0.85f, 0.6f, 0f)), (0.3f, new Color(1f, 0.85f, 0.6f, 0.35f)), (0.7f, new Color(1f, 0.8f, 0.5f, 0.35f)), (1f, new Color(1f, 0.8f, 0.5f, 0f)) });
        var hot = G(new[] { (0f, new Color(1f, 0.6f, 0.2f, 0f)), (0.2f, new Color(1f, 0.55f, 0.15f, 0.9f)), (1f, new Color(1f, 0.3f, 0.05f, 0f)) });

        Vector2 center = new(A.Width / 2f, A.Height / 2f);
        Func<Vector2> atImpact = () => impactPos;

        // Ambient parallax weather: always on, a quarter of the budget.
        var far = Add("dustFar", -1, false, 0.125f, null, farLayer, FxTextures.Dot, false, 7f, mote, m =>
        {
            Dir(m, 0.4f, 1f, 25, 8, 22); m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Box;
            m.EmissionBoxExtents = new Vector3(720, 420, 0); m.ScaleMin = 0.05f; m.ScaleMax = 0.11f;
        }, local: true, z: -8);
        far.Node.Position = center; far.Node.Preprocess = 7;
        var near = Add("embersNear", -1, false, 0.125f, null, nearLayer, FxTextures.Dot, false, 4f, hot, m =>
        {
            Dir(m, 0.25f, -1f, 30, 20, 60); m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Box;
            m.EmissionBoxExtents = new Vector3(720, 420, 0); m.ScaleMin = 0.08f; m.ScaleMax = 0.18f;
            m.TangentialAccelMin = -15; m.TangentialAccelMax = 15;
        }, local: true, z: 9);
        near.Node.Position = center; near.Node.Preprocess = 4;

        // 0 fire slash
        Add("weaponFire", 0, false, 0.2f, () => brann.Weapon("tip"), null, FxTextures.Flame, true, 0.45f, fire, m =>
        {
            Dir(m, 0, -1, 25, 40, 110); m.Gravity = new Vector3(0, -120, 0); m.ScaleMin = 0.35f; m.ScaleMax = 0.6f;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Sphere; m.EmissionSphereRadius = 18;
        });
        Add("impactFire", 0, true, 0.3f, atImpact, null, FxTextures.Flame, true, 0.9f, fireBall, ImpactFire, explosiveness: 0.95f);
        Add("embers", 0, true, 0.25f, atImpact, null, FxTextures.Dot, false, 1.3f, ember, Embers, explosiveness: 0.8f);
        // 1 fire axe
        Add("axeFire", 1, false, 0.3f, () => orc.Weapon("head"), null, FxTextures.Flame, true, 0.5f, fire, m =>
        {
            Dir(m, 0, -1, 30, 50, 120); m.Gravity = new Vector3(0, -150, 0); m.ScaleMin = 0.4f; m.ScaleMax = 0.75f;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Sphere; m.EmissionSphereRadius = 28;
        });
        Add("impactFire", 1, true, 0.25f, atImpact, null, FxTextures.Flame, true, 0.9f, fireBall, ImpactFire, explosiveness: 0.95f);
        Add("embers", 1, true, 0.2f, atImpact, null, FxTextures.Dot, false, 1.3f, ember, Embers, explosiveness: 0.8f);
        // 2 frost shot
        Add("frostTrail", 2, false, 0.3f, () => projectile.Position, null, FxTextures.Shard, false, 0.5f, frost, m =>
        {
            Dir(m, 0, 0, 180, 10, 50); m.DampingMin = 20; m.DampingMax = 40; m.ScaleMin = 0.4f; m.ScaleMax = 0.9f;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Sphere; m.EmissionSphereRadius = 10;
            m.AngleMin = 0; m.AngleMax = 360; m.AngularVelocityMin = -200; m.AngularVelocityMax = 200;
        });
        Add("frostBurst", 2, true, 0.25f, atImpact, null, FxTextures.Shard, false, 0.9f, frost, m =>
        {
            Dir(m, 0, -1, 180, 160, 420); m.DampingMin = 300; m.DampingMax = 400; m.Gravity = new Vector3(0, 250, 0);
            m.ScaleMin = 0.5f; m.ScaleMax = 1.1f; m.AngleMin = 0; m.AngleMax = 360; m.AngularVelocityMin = -300; m.AngularVelocityMax = 300;
        }, explosiveness: 1f);
        Add("frostMist", 2, true, 0.2f, atImpact, null, FxTextures.Smoke, true, 1.1f, mist, m =>
        {
            Dir(m, 0, -1, 180, 20, 70); m.ScaleMin = 1.0f; m.ScaleMax = 1.8f; m.DampingMin = 20; m.DampingMax = 30;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Sphere; m.EmissionSphereRadius = 40;
        }, explosiveness: 0.9f);
        // 3 spirit ward
        Add("wardMotes", 3, false, 0.4f, () => brann.Chest, null, FxTextures.Dot, false, 0.8f, spirit, m =>
        {
            Dir(m, 0, -1, 20, 20, 60); m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Ring;
            m.EmissionRingAxis = new Vector3(0, 0, 1); m.EmissionRingRadius = 150; m.EmissionRingInnerRadius = 110; m.EmissionRingHeight = 0;
            m.OrbitVelocityMin = 0.15f; m.OrbitVelocityMax = 0.35f; m.ScaleMin = 0.08f; m.ScaleMax = 0.16f;
        });
        Add("wardSparks", 3, true, 0.35f, atImpact, null, FxTextures.Streak, false, 0.6f, spirit, m =>
        {
            Dir(m, 0, -1, 180, 200, 520); m.DampingMin = 400; m.DampingMax = 500; m.ParticleFlagAlignY = true; m.ScaleMin = 0.4f; m.ScaleMax = 0.8f;
        }, explosiveness: 1f);
        // 4 storm bolt
        Add("stormCharge", 4, false, 0.15f, () => brann.Weapon("tip"), null, FxTextures.Streak, false, 0.3f, storm, m =>
        {
            Dir(m, 0, -1, 180, 60, 160); m.RadialAccelMin = -500; m.RadialAccelMax = -300; m.ParticleFlagAlignY = true;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Sphere; m.EmissionSphereRadius = 26; m.ScaleMin = 0.25f; m.ScaleMax = 0.5f;
        });
        var rainE = Add("rain", 4, false, 0.35f, null, nearLayer, FxTextures.Streak, false, 0.55f, rain, m =>
        {
            Dir(m, 0.18f, 1f, 3, 1300, 1600); m.ParticleFlagAlignY = true; m.ScaleMin = 0.35f; m.ScaleMax = 0.6f;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Box; m.EmissionBoxExtents = new Vector3(780, 10, 0);
        }, local: true, z: 9);
        rainE.Node.Position = new Vector2(A.Width / 2f - 80, -40);
        Add("stormSparks", 4, true, 0.25f, atImpact, null, FxTextures.Streak, false, 0.7f, storm, m =>
        {
            Dir(m, 0, -1, 180, 250, 650); m.Gravity = new Vector3(0, 600, 0); m.DampingMin = 100; m.DampingMax = 150; m.ParticleFlagAlignY = true;
            m.ScaleMin = 0.3f; m.ScaleMax = 0.6f;
        }, explosiveness: 1f);
        // 5 heavy chop
        Add("chopDust", 5, true, 0.35f, () => brann.Pos + new Vector2(0, -6), null, FxTextures.Smoke, true, 1.3f, dust, m =>
        {
            Dir(m, 0, -1, 80, 60, 220); m.DampingMin = 120; m.DampingMax = 160; m.Gravity = new Vector3(0, -20, 0);
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Box; m.EmissionBoxExtents = new Vector3(90, 8, 0);
            m.ScaleMin = 0.9f; m.ScaleMax = 1.8f; m.AngleMin = 0; m.AngleMax = 360;
        }, additive: false, explosiveness: 0.85f);
        Add("chopSparks", 5, true, 0.2f, atImpact, null, FxTextures.Streak, false, 0.5f, spark, m =>
        {
            Dir(m, 0, -1, 180, 250, 600); m.Gravity = new Vector3(0, 700, 0); m.ParticleFlagAlignY = true; m.ScaleMin = 0.3f; m.ScaleMax = 0.6f;
        }, explosiveness: 1f);
        var ring = Add("chopRing", 5, true, 0.2f, () => brann.Pos, null, FxTextures.Smoke, true, 0.9f, dust, m =>
        {
            Dir(m, 1, 0, 180, 260, 400); m.DampingMin = 380; m.DampingMax = 450; m.ScaleMin = 0.7f; m.ScaleMax = 1.2f;
        }, additive: false, explosiveness: 1f, local: true);
        ring.Node.Scale = new Vector2(1f, 0.28f); // flattened ground shock ring
        // 6 poison hit
        Add("poisonDrip", 6, false, 0.15f, () => brann.Weapon("tip"), null, FxTextures.Dot, false, 0.6f, poison, m =>
        {
            Dir(m, 0, 1, 20, 10, 40); m.Gravity = new Vector3(0, 500, 0); m.ScaleMin = 0.08f; m.ScaleMax = 0.16f;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Sphere; m.EmissionSphereRadius = 14;
        });
        Add("poisonSplash", 6, true, 0.25f, atImpact, null, FxTextures.Dot, false, 0.8f, poison, m =>
        {
            Dir(m, 0, -1, 180, 150, 380); m.Gravity = new Vector3(0, 500, 0); m.DampingMin = 50; m.DampingMax = 80; m.ScaleMin = 0.08f; m.ScaleMax = 0.2f;
        }, explosiveness: 1f);
        Add("poisonBubbles", 6, true, 0.35f, () => orc.Chest, null, FxTextures.Bubble, false, 1.3f, poison, m =>
        {
            Dir(m, 0, -1, 30, 20, 70); m.Gravity = new Vector3(0, -60, 0); m.ScaleMin = 0.6f; m.ScaleMax = 1.2f;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Box; m.EmissionBoxExtents = new Vector3(60, 90, 0);
        }, explosiveness: 0.25f);
        // 7 elite aura
        Add("eliteAura", 7, false, 0.45f, () => orc.Pos + new Vector2(0, -orc.BodySize.Y * 0.45f), null, FxTextures.Flame, true, 0.6f, elite, m =>
        {
            Dir(m, 0, -1, 15, 40, 110); m.Gravity = new Vector3(0, -120, 0); m.ScaleMin = 0.45f; m.ScaleMax = 0.9f;
            m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Box;
            m.EmissionBoxExtents = new Vector3(orc.BodySize.X * 0.5f, orc.BodySize.Y * 0.45f, 0);
        }, z: -1);
        Add("eliteSparks", 7, true, 0.3f, atImpact, null, FxTextures.Streak, false, 0.6f, elite, m =>
        {
            Dir(m, 0, -1, 180, 220, 560); m.DampingMin = 250; m.DampingMax = 300; m.ParticleFlagAlignY = true; m.ScaleMin = 0.35f; m.ScaleMax = 0.7f;
        }, explosiveness: 1f);

        foreach (var e in emitters.Where(e => e.Beat < 0)) e.Node.Emitting = true;
    }

    static void ImpactFire(ParticleProcessMaterial m)
    {
        Dir(m, 0, -1, 180, 120, 340); m.DampingMin = 260; m.DampingMax = 380; m.Gravity = new Vector3(0, -140, 0);
        m.ScaleMin = 0.45f; m.ScaleMax = 0.9f; m.EmissionShape = ParticleProcessMaterial.EmissionShapeEnum.Sphere; m.EmissionSphereRadius = 30;
    }

    static void Embers(ParticleProcessMaterial m)
    {
        Dir(m, 0, -1, 75, 180, 460); m.Gravity = new Vector3(0, 380, 0); m.DampingMin = 30; m.DampingMax = 50; m.ScaleMin = 0.05f; m.ScaleMax = 0.12f;
    }

    // ---------------------------------------------------------------- fight flow

    public void StartFight(int loops)
    {
        LoopsTarget = Math.Max(1, loops);
        LoopsDone = 0;
        Clock = 0;
        absBeat = 0;
        Fighting = true;
        BeginBeat(0);
    }

    public void StopFight()
    {
        Fighting = false;
        foreach (var e in emitters.Where(e => e.Beat >= 0)) e.Node.Emitting = false;
        ResetVisuals();
        brann.Offset = orc.Offset = Vector2.Zero;
        brann.SetPose("idle"); orc.SetPose("idle");
        brann.Sync(); orc.Sync();
    }

    void ResetVisuals()
    {
        haze.Visible = ward.Visible = glowLine.Visible = glowCore.Visible = glowTip.Visible = projectile.Visible = false;
        boltGlow.Visible = boltCore.Visible = boltBranch.Visible = chargeArc.Visible = false;
        fxLight.Energy = 0; stormLight.Energy = 0;
        ribbonSamples.Clear();
        foreach (var a in new[] { brann, orc }) { a.Flash = a.TintAmount = a.Aura = 0; }
    }

    void Mark(string effect)
    {
        string beat = Recipes[BeatIndex].Name;
        if (!Coverage.TryGetValue(beat, out var set)) Coverage[beat] = set = new SortedSet<string>();
        set.Add(effect);
    }

    void StartBeatEmitters(int b)
    {
        foreach (var e in emitters.Where(e => e.Beat >= 0))
        {
            if (e.Beat != b) { if (!e.Burst) e.Node.Emitting = false; continue; }
            if (!e.Burst) { MoveEmitter(e); e.Node.Emitting = true; Mark("particles:" + e.Name); }
        }
    }

    void BeginBeat(int b)
    {
        BeatIndex = b;
        var r = Recipes[b];
        impactDone = false;
        lastArcS = -1;
        ResetVisuals();
        StartBeatEmitters(b);
        BeatPlays[r.Name] = BeatPlays.GetValueOrDefault(r.Name) + 1;
        Mark("bloom");
        Mark("lighting");
        Mark("parallaxWeather");
        BeatStarted?.Invoke(b, r.Name);
    }

    void EndFight()
    {
        StopFight();
        Finished?.Invoke();
    }

    void MoveEmitter(Emitter e)
    {
        if (e.Anchor != null && !e.Node.LocalCoords) e.Node.GlobalPosition = e.Anchor();
        else if (e.Anchor != null) e.Node.Position = e.Anchor();
    }

    static float Smooth(float x) { x = Math.Clamp(x, 0f, 1f); return x * x * (3 - 2 * x); }

    public override void _Process(double delta)
    {
        animTime += delta;
        if (Fighting)
        {
            Clock += delta;
            int total = (int)(Clock / beatSec);
            while (absBeat < total)
            {
                absBeat++;
                if (absBeat % Recipes.Length == 0)
                {
                    LoopsDone++;
                    LoopCompleted?.Invoke(LoopsDone);
                    if (LoopsDone >= LoopsTarget) { EndFight(); return; }
                }
                BeginBeat(absBeat % Recipes.Length);
            }
            float t = (float)(Clock - absBeat * beatSec);
            UpdateFight(t, (float)delta);
        }
        UpdateCommon((float)delta);
    }

    void UpdateFight(float t, float dt)
    {
        var r = Recipes[BeatIndex];
        var att = r.BrannAttacks ? brann : orc;
        var tgt = r.BrannAttacks ? orc : brann;
        float dir = Math.Sign(tgt.Art.Home.X - att.Art.Home.X);
        bool frozen = Clock < hitStopUntil;
        foreach (var e in emitters) e.Node.SpeedScale = frozen ? 0.05 : 1.0;

        if (!frozen)
        {
            // poses: windup -> strike -> idle for the attacker; hurt for the target
            string ap = t < r.StrikeAt ? "windup" : t < AtkEnd ? "attack" : "idle";
            if (att.Pose != ap) { att.SetPose(ap); if (ap == "attack") Mark("strike"); }
            string tp = "idle";
            if (r.TargetHurt && t >= Impact && t < HurtEnd) tp = "hurt";
            else if (!r.TargetHurt && t > 0.1f && t < HurtEnd) tp = "windup"; // bracing behind the ward
            if (tgt.Pose != tp) { tgt.SetPose(tp); if (tp == "hurt") Mark("hurt"); }
            Mark("windup");

            float pull = r.StrikeAt - 0.12f, off;
            if (t < pull) off = -14 * Smooth(t / pull);
            else if (t < Impact) off = Mathf.Lerp(-14, r.Lunge, Smooth((t - pull) / (Impact - pull)));
            else if (t < AtkEnd) off = r.Lunge;
            else off = Mathf.Lerp(r.Lunge, 0, Smooth((t - AtkEnd) / 0.4f));
            att.Offset = new Vector2(off * dir, 0);
            float kb = r.TargetHurt && t >= Impact ? 30 * MathF.Exp(-(t - Impact) * 5f) : 0;
            tgt.Offset = new Vector2(kb * dir, 0);
        }

        UpdateRibbon(r, att, t, frozen);
        UpdateWeaponGlow(r, att, t);
        UpdateRecipe(r, att, tgt, t, dt, dir);

        if (!impactDone && t >= Impact) DoImpact(r, att, tgt, dir);

        foreach (var e in emitters.Where(e => e.Beat == BeatIndex))
        {
            if (!e.Burst) MoveEmitter(e);
            if (!e.Burst && e.Node.Emitting && t > (e.Name == "rain" ? 1.45f : 1.0f)) e.Node.Emitting = false;
        }

        float flashDecay = MathF.Exp(-dt * 14f);
        tgt.Flash *= flashDecay;
        att.Flash *= flashDecay;
        brann.Sync(); orc.Sync();
    }

    void DoImpact(Recipe r, ActorView att, ActorView tgt, float dir)
    {
        impactDone = true;
        impactPos = r.Name switch
        {
            "frost shot" => tgt.Chest,
            "storm bolt" => tgt.HeadTop,
            "spirit ward" => brann.Chest + (att.Weapon("tip") - brann.Chest).Normalized() * 150f,
            "heavy chop" => att.Weapon("head"),
            _ => att.Weapon("tip"),
        };
        hitStopUntil = Clock + r.HitStop; Mark("hitStop");
        shakeAmp = r.Shake; Mark("shake");
        if (r.TargetHurt) { tgt.Flash = 1f; tgt.FlashColor = r.Flash; Mark("flash"); }
        Mark("impact");
        foreach (var e in emitters.Where(e => e.Beat == BeatIndex && e.Burst))
        {
            MoveEmitter(e);
            e.Node.Restart();
            e.Node.Emitting = true;
            Mark("particles:" + e.Name);
        }
        foreach (var e in emitters.Where(e => e.Beat == BeatIndex))
            if (((CanvasItemMaterial)e.Node.Material).ParticlesAnimation) Mark("flipbook");
        if (r.Name is "fire slash" or "fire axe" or "storm bolt") AddScorch(tgt.Pos + new Vector2(0, 4));
        if (r.Name == "storm bolt") { ScreenFlash = 0.20f; ScreenFlashColor = new Color(0.8f, 0.85f, 1f); Mark("screenFlash"); }
        if (r.Name == "heavy chop") { ScreenFlash = 0.18f; ScreenFlashColor = Colors.White; }
        ImpactHit?.Invoke(BeatIndex, r.Name);
    }

    void AddScorch(Vector2 at)
    {
        var s = scorches[scorchNext];
        scorchBorn[scorchNext] = animTime;
        scorchNext = (scorchNext + 1) % scorches.Length;
        s.Position = at;
        s.Scale = new Vector2(1.1f, 1f);
        s.Visible = true;
        Mark("scorch");
    }

    // Weapon-tip ribbon: a triangle-strip mesh swept between the mid blade and the tip.
    // The swing between the windup and attack frames is an arc around the interpolated grip.
    void UpdateRibbon(Recipe r, ActorView att, float t, bool frozen)
    {
        float s0 = r.StrikeAt - 0.07f, s1 = r.StrikeAt + 0.07f;
        if (!frozen && t >= s0 && t <= s1 + 0.04f)
        {
            float sNow = Math.Clamp((t - s0) / (s1 - s0), 0f, 1f);
            float from = lastArcS < 0 ? sNow : lastArcS;
            for (int k = 1; k <= 5; k++)
            {
                float s = Mathf.Lerp(from, sNow, k / 5f);
                var (inner, outer) = ArcPoint(att, s);
                ribbonSamples.Add((inner, outer, Clock - (sNow - s) * (s1 - s0)));
            }
            lastArcS = sNow;
            Mark("ribbon");
        }
        ribbonSamples.RemoveAll(p => Clock - p.t > 0.28);
        ribbonMesh.ClearSurfaces();
        int n = ribbonSamples.Count;
        if (n < 2) return;
        var verts = new Vector2[n * 2];
        var cols = new Color[n * 2];
        var uvs = new Vector2[n * 2];
        for (int i = 0; i < n; i++)
        {
            var p = ribbonSamples[i];
            float age = (float)((Clock - p.t) / 0.28);
            float a = Math.Clamp(1f - age, 0f, 1f) * ((float)i / (n - 1));
            var c = new Color(r.Glow.R * 1.4f, r.Glow.G * 1.4f, r.Glow.B * 1.4f, a);
            verts[i * 2] = p.inner; verts[i * 2 + 1] = p.outer;
            cols[i * 2] = c; cols[i * 2 + 1] = c;
            float u = (float)i / (n - 1);
            uvs[i * 2] = new Vector2(u, 0.05f); uvs[i * 2 + 1] = new Vector2(u, 0.95f);
        }
        var arrays = new Godot.Collections.Array();
        arrays.Resize((int)Mesh.ArrayType.Max);
        arrays[(int)Mesh.ArrayType.Vertex] = verts;
        arrays[(int)Mesh.ArrayType.Color] = cols;
        arrays[(int)Mesh.ArrayType.TexUV] = uvs;
        ribbonMesh.AddSurfaceFromArrays(Mesh.PrimitiveType.TriangleStrip, arrays);
    }

    (Vector2 inner, Vector2 outer) ArcPoint(ActorView a, float s)
    {
        Vector2 gw = a.PointOf("windup", "grip") ?? a.Chest, tw = a.PointOf("windup", "tip") ?? a.HeadTop;
        Vector2 ga = a.PointOf("attack", "grip") ?? a.Chest, ta = a.PointOf("attack", "tip") ?? a.Chest;
        Vector2 vw = tw - gw, va = ta - ga;
        var g = gw.Lerp(ga, s);
        float ang = Mathf.LerpAngle(vw.Angle(), va.Angle(), s);
        float len = Mathf.Lerp(vw.Length(), va.Length(), s);
        var d = Vector2.FromAngle(ang);
        return (g + d * len * 0.45f, g + d * len);
    }

    void UpdateWeaponGlow(Recipe r, ActorView att, float t)
    {
        var grip = att.PointOf(att.Pose, "grip");
        var tip = att.PointOf(att.Pose, "tip") ?? att.PointOf(att.Pose, "head");
        float k = t < 0.1f ? 0 : t < r.StrikeAt ? Smooth((t - 0.1f) / (r.StrikeAt - 0.1f)) : t < AtkEnd + 0.15f ? 1f : Math.Max(0, 1f - (t - AtkEnd - 0.15f) / 0.2f);
        bool on = grip.HasValue && tip.HasValue && k > 0.01f;
        glowLine.Visible = glowCore.Visible = glowTip.Visible = on;
        if (!on) return;
        var g = grip.Value; var tp = tip.Value;
        glowLine.Points = new[] { g.Lerp(tp, 0.15f), tp };
        glowCore.Points = glowLine.Points;
        glowLine.Gradient = FxTextures.Grad((0f, new Color(r.Glow, 0f)), (1f, new Color(r.Glow.R, r.Glow.G, r.Glow.B, 0.9f * k)));
        glowCore.Gradient = FxTextures.Grad((0f, new Color(1, 1, 1, 0f)), (1f, new Color(1, 1, 1, 0.85f * k)));
        glowTip.Position = tp;
        glowTip.Modulate = new Color(r.Glow.R, r.Glow.G, r.Glow.B, k);
        float pulse = 1.4f + 0.25f * MathF.Sin((float)animTime * 20f);
        glowTip.Scale = new Vector2(pulse, pulse);
        Mark("glowWeapon");
    }

    void UpdateRecipe(Recipe r, ActorView att, ActorView tgt, float t, float dt, float dir)
    {
        // Effect light: colour per recipe, anchored where the effect is.
        Vector2 lightAt = t < Impact ? att.Weapon(r.Name == "fire axe" ? "head" : "tip") : impactPos;
        float le = t < Impact ? 0.5f * Smooth(t / Impact) : MathF.Exp(-(t - Impact) * 3f);
        fxLight.Color = r.LightColor;
        fxLight.Position = lightAt;
        fxLight.Energy = r.LightEnergy * le * (0.9f + 0.1f * MathF.Sin((float)animTime * 31f));

        haze.Visible = false;
        switch (r.Name)
        {
            case "fire slash":
            case "fire axe":
            {
                var at = t < Impact ? att.Weapon(r.Name == "fire axe" ? "head" : "tip") : impactPos;
                ShowHaze(at, t < Impact ? 0.6f + 0.4f * Smooth(t / Impact) : Math.Max(0f, 1f - (t - Impact) / 0.85f) + 0.2f);
                break;
            }
            case "frost shot":
            {
                float launch = r.StrikeAt + 0.04f;
                projectile.Visible = t < Impact;
                if (t < launch)
                {
                    projectile.Position = att.Weapon("tip");
                    float g = 0.4f + 0.8f * Smooth(t / launch);
                    projectile.Scale = new Vector2(g, g);
                }
                else if (t < Impact)
                {
                    float s = (t - launch) / (Impact - launch);
                    var a = att.PointOf("attack", "tip") ?? att.Chest;
                    var b = tgt.Chest;
                    var mid = (a + b) / 2 + new Vector2(0, -90);
                    projectile.Position = a.Lerp(mid, s).Lerp(mid.Lerp(b, s), s);
                    projectile.Scale = new Vector2(1.2f, 1.2f);
                    Mark("frostProjectile");
                }
                projectileShard.Rotation += dt * 14f;
                if (t >= Impact) { tgt.Tint = new Color(0.55f, 0.85f, 1f); tgt.TintAmount = 0.75f * Math.Max(0, 1f - (t - Impact) / 0.85f); Mark("tint"); }
                if (t < Impact) fxLight.Position = projectile.Position;
                break;
            }
            case "spirit ward":
            {
                float k = t < 0.15f ? t / 0.15f : t > 1.3f ? Math.Max(0, (1.5f - t) / 0.2f) : 1f;
                ward.Visible = true;
                ward.Position = brann.Chest - ward.Size / 2 + new Vector2(0, 20);
                float hit = t >= Impact ? Math.Max(0, 1f - (t - Impact) / 0.45f) : 0f;
                wardMat.SetShaderParameter("intensity", k * (0.8f + hit * 1.2f));
                wardMat.SetShaderParameter("hit", hit);
                brann.Aura = k * 0.9f; brann.AuraColor = new Color(0.4f, 0.95f, 1f);
                fxLight.Position = brann.Chest; fxLight.Energy = r.LightEnergy * (0.3f + 0.7f * hit);
                Mark("wardRing"); Mark("aura");
                break;
            }
            case "storm bolt":
            {
                bool charge = t > 0.1f && t < 0.6f;
                chargeArc.Visible = charge;
                if (charge)
                {
                    var tip = att.Weapon("tip");
                    if (animTime >= boltRegenAt) chargeArc.Points = Jagged(tip + new Vector2(-30, -40), tip + new Vector2(35, 20), 3, 18f);
                    Mark("lightning");
                }
                bool bolt = t >= 0.58f && t < 0.92f && MathF.Sin(t * 95f) > -0.35f;
                boltGlow.Visible = boltCore.Visible = boltBranch.Visible = bolt;
                if (bolt && animTime >= boltRegenAt)
                {
                    var top = new Vector2(tgt.Pos.X + 50, -30);
                    var pts = Jagged(top, tgt.HeadTop, 5, 70f);
                    boltGlow.Points = pts; boltCore.Points = pts;
                    var from = pts[pts.Length / 3];
                    boltBranch.Points = Jagged(from, from + new Vector2(rng.RandfRange(-160, 160), rng.RandfRange(80, 200)), 3, 25f);
                }
                if (animTime >= boltRegenAt) boltRegenAt = animTime + 0.045;
                stormLight.Position = tgt.HeadTop + new Vector2(0, -120);
                stormLight.Energy = bolt ? r.LightEnergy * rng.RandfRange(0.7f, 1f) : stormLight.Energy * MathF.Exp(-dt * 20f);
                if (t >= Impact) { tgt.Tint = new Color(0.8f, 0.9f, 1f); tgt.TintAmount = Math.Max(0, 0.6f - (t - Impact)); }
                break;
            }
            case "heavy chop":
                if (t >= Impact) Mark("hurt");
                break;
            case "poison hit":
                if (t >= Impact)
                {
                    tgt.Tint = new Color(0.45f, 1f, 0.3f);
                    tgt.TintAmount = (0.45f + 0.25f * MathF.Sin((t - Impact) * 18f)) * Math.Max(0, 1f - (t - Impact) / 0.88f);
                    fxLight.Position = tgt.Chest;
                    Mark("tint");
                }
                break;
            case "elite aura":
            {
                float k = t < 0.2f ? t / 0.2f : t > 1.3f ? Math.Max(0, (1.5f - t) / 0.2f) : 1f;
                orc.Aura = k; orc.AuraColor = new Color(1f, 0.15f, 0.3f);
                ShowHaze(orc.Pos + new Vector2(0, -orc.BodySize.Y * 0.55f), 0.45f * k);
                if (t < Impact) { fxLight.Position = orc.Chest; fxLight.Energy = r.LightEnergy * 0.6f * k; }
                Mark("aura");
                break;
            }
        }
    }

    void ShowHaze(Vector2 at, float intensity)
    {
        haze.Visible = intensity > 0.01f;
        haze.Position = at - new Vector2(haze.Size.X * 0.5f, haze.Size.Y * 0.7f);
        hazeMat.SetShaderParameter("intensity", intensity);
        Mark("heatHaze");
    }

    Vector2[] Jagged(Vector2 a, Vector2 b, int levels, float disp)
    {
        var pts = new List<Vector2> { a, b };
        for (int l = 0; l < levels; l++)
        {
            var next = new List<Vector2>();
            for (int i = 0; i < pts.Count - 1; i++)
            {
                var p = pts[i]; var q = pts[i + 1];
                var n = (q - p).Orthogonal().Normalized();
                next.Add(p);
                next.Add((p + q) / 2 + n * rng.RandfRange(-disp, disp));
            }
            next.Add(pts[^1]);
            pts = next;
            disp *= 0.55f;
        }
        return pts.ToArray();
    }

    void UpdateCommon(float dt)
    {
        float T = (float)animTime;
        shakeAmp *= MathF.Exp(-dt * 9f);
        cam.Position = new Vector2(A.Width / 2f + 14f * MathF.Sin(T * 0.35f), A.Height / 2f + 6f * MathF.Sin(T * 0.27f));
        cam.Offset = shakeAmp > 0.2f ? new Vector2(MathF.Sin(T * 71f) + 0.5f * MathF.Sin(T * 113f), MathF.Cos(T * 67f) + 0.5f * MathF.Sin(T * 97f)) * shakeAmp * 0.7f : Vector2.Zero;
        torchL.Energy = 0.55f + 0.08f * MathF.Sin(T * 9.1f) + 0.05f * MathF.Sin(T * 23.7f);
        torchR.Energy = 0.55f + 0.08f * MathF.Sin(T * 8.3f + 1.3f) + 0.05f * MathF.Sin(T * 19.1f);
        ScreenFlash *= MathF.Exp(-dt * 10f);
        for (int i = 0; i < scorches.Length; i++)
        {
            float age = (float)(animTime - scorchBorn[i]);
            if (!scorches[i].Visible) continue;
            float a = age < 0.15f ? age / 0.15f : Math.Max(0, 1f - (age - 1.5f) / 2.5f);
            scorches[i].Modulate = new Color(0.06f, 0.03f, 0.02f, 0.8f * a);
            if (a <= 0) scorches[i].Visible = false;
        }
        if (!Fighting) { brann.Sync(); orc.Sync(); }
    }
}
