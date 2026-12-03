// Procedural effect textures (white, shape in alpha; particle colour ramps tint them) and
// the GPUParticles2D factory. Flipbooks are 4x4 atlases played by CanvasItemMaterial.
using Godot;
using System;

namespace TrialGodot;

public static class FxTextures
{
    public static Texture2D Dot, Flame, Smoke, Shard, Streak, Bubble, Scorch, Ribbon, LightRadial;
    public static NoiseTexture2D Noise;

    static Texture2D Make(int w, int h, Func<int, int, float> alpha, bool mip = true)
    {
        var data = new byte[w * h * 4];
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++)
            {
                int i = (y * w + x) * 4;
                byte a = (byte)Math.Clamp((int)(alpha(x, y) * 255f), 0, 255);
                data[i] = 255; data[i + 1] = 255; data[i + 2] = 255; data[i + 3] = a;
            }
        var img = Image.CreateFromData(w, h, false, Image.Format.Rgba8, data);
        if (mip) img.GenerateMipmaps();
        return ImageTexture.CreateFromImage(img);
    }

    static float Hash(int x, int y, int s)
    {
        uint h = (uint)(x * 374761393 + y * 668265263 + s * 2147483647);
        h = (h ^ (h >> 13)) * 1274126177u;
        return ((h ^ (h >> 16)) & 0xffff) / 65535f;
    }

    static float ValueNoise(float x, float y, int s)
    {
        int xi = (int)MathF.Floor(x), yi = (int)MathF.Floor(y);
        float fx = x - xi, fy = y - yi;
        fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        float a = Hash(xi, yi, s), b = Hash(xi + 1, yi, s), c = Hash(xi, yi + 1, s), d = Hash(xi + 1, yi + 1, s);
        return Mathf.Lerp(Mathf.Lerp(a, b, fx), Mathf.Lerp(c, d, fx), fy);
    }

    /// 4x4 flipbook atlas of 64px cells; cell(frame, u, v) returns alpha with u,v in [-1,1].
    static Texture2D Flipbook(Func<int, float, float, float> cell)
    {
        const int C = 64, N = 4;
        return Make(C * N, C * N, (x, y) =>
        {
            int frame = (y / C) * N + (x / C);
            float u = ((x % C) + 0.5f) / C * 2f - 1f, v = ((y % C) + 0.5f) / C * 2f - 1f;
            return cell(frame, u, v);
        });
    }

    public static void Build()
    {
        Dot = Make(64, 64, (x, y) =>
        {
            float u = (x + 0.5f) / 32f - 1f, v = (y + 0.5f) / 32f - 1f;
            float d = MathF.Sqrt(u * u + v * v);
            return MathF.Pow(Math.Clamp(1f - d, 0f, 1f), 2.2f);
        });
        // Flame: a teardrop licking upward; noise and shape change per frame (birth -> fade).
        Flame = Flipbook((f, u, v) =>
        {
            float life = f / 15f;
            float w = 0.55f * (1f - life * 0.45f);
            float n = ValueNoise(u * 3f + f * 1.3f, v * 3f - f * 0.9f, 7) - 0.5f;
            float uu = u + n * 0.5f * (0.5f - v);
            float body = 1f - MathF.Sqrt(uu * uu / (w * w) + MathF.Pow(Math.Max(v + 0.15f, 0f) / 0.85f, 2f) + MathF.Pow(Math.Min(v + 0.15f, 0f) / 0.75f, 2f) * 3f);
            return Math.Clamp(body * 1.6f, 0f, 1f) * (1f - life * 0.5f);
        });
        // Smoke: lumpy puff growing and thinning over the 16 frames.
        Smoke = Flipbook((f, u, v) =>
        {
            float life = f / 15f;
            float r = 0.45f + life * 0.45f;
            float n = ValueNoise(u * 2.5f + 11 + f * 0.25f, v * 2.5f + f * 0.2f, 3);
            float d = MathF.Sqrt(u * u + v * v) / r + (n - 0.5f) * 0.6f;
            return Math.Clamp(1f - d, 0f, 1f) * (0.9f - life * 0.6f);
        });
        Shard = Make(32, 32, (x, y) =>
        {
            float u = (x + 0.5f) / 16f - 1f, v = (y + 0.5f) / 16f - 1f;
            float d = MathF.Abs(u) * 2.4f + MathF.Abs(v);
            return Math.Clamp((1f - d) * 3f, 0f, 1f);
        });
        Streak = Make(16, 64, (x, y) =>
        {
            float u = (x + 0.5f) / 8f - 1f, v = (y + 0.5f) / 32f - 1f;
            return Math.Clamp(1f - MathF.Abs(u) * 1.6f, 0f, 1f) * Math.Clamp(1f - MathF.Abs(v), 0f, 1f);
        });
        Bubble = Make(32, 32, (x, y) =>
        {
            float u = (x + 0.5f) / 16f - 1f, v = (y + 0.5f) / 16f - 1f;
            float d = MathF.Sqrt(u * u + v * v);
            float ring = MathF.Exp(-MathF.Pow((d - 0.75f) / 0.12f, 2f));
            float hl = MathF.Exp(-((u + 0.3f) * (u + 0.3f) + (v + 0.3f) * (v + 0.3f)) / 0.03f);
            return Math.Clamp(ring + hl + 0.15f * (d < 0.75f ? 1 : 0), 0f, 1f);
        });
        Scorch = Make(256, 96, (x, y) =>
        {
            float u = (x + 0.5f) / 128f - 1f, v = (y + 0.5f) / 48f - 1f;
            float n = ValueNoise(x / 14f, y / 10f, 21);
            float d = MathF.Sqrt(u * u + v * v) + (n - 0.5f) * 0.45f;
            return Math.Clamp((1f - d) * 1.4f, 0f, 1f) * 0.85f;
        });
        // Ribbon cross-section: bright core, soft edges (v across the ribbon).
        Ribbon = Make(64, 32, (x, y) =>
        {
            float v = (y + 0.5f) / 32f;
            return MathF.Pow(MathF.Sin(v * MathF.PI), 1.5f);
        }, false);
        LightRadial = new GradientTexture2D
        {
            Width = 256, Height = 256,
            Fill = GradientTexture2D.FillEnum.Radial,
            FillFrom = new Vector2(0.5f, 0.5f), FillTo = new Vector2(1f, 0.5f),
            Gradient = Grad((0f, new Color(1, 1, 1, 1)), (1f, new Color(1, 1, 1, 0))),
        };
        Noise = new NoiseTexture2D
        {
            Width = 256, Height = 256, Seamless = true,
            Noise = new FastNoiseLite { Frequency = 0.03f, NoiseType = FastNoiseLite.NoiseTypeEnum.Simplex },
        };
    }

    public static Gradient Grad(params (float t, Color c)[] stops)
    {
        var g = new Gradient();
        var off = new float[stops.Length];
        var col = new Color[stops.Length];
        for (int i = 0; i < stops.Length; i++) { off[i] = stops[i].t; col[i] = stops[i].c; }
        g.Offsets = off;
        g.Colors = col;
        return g;
    }
}

/// One GPU particle system plus how the battle drives it.
public sealed class Emitter
{
    public string Name;
    public int Beat;            // owning beat index, -1 = ambient weather
    public bool Burst;          // restart at impact; otherwise emits while its beat is live
    public float Fraction;      // share of the quality particle budget
    public Func<Vector2> Anchor; // world position each frame (null = static)
    public GpuParticles2D Node;

    public static GpuParticles2D Make(Texture2D tex, bool flipbook, int amount, float lifetime,
        Gradient ramp, Action<ParticleProcessMaterial> cfg, bool additive = true, bool oneShot = false,
        float explosiveness = 0f, bool local = false)
    {
        var pm = new ParticleProcessMaterial
        {
            ParticleFlagDisableZ = true,
            Gravity = Vector3.Zero,
            ColorRamp = new GradientTexture1D { Gradient = ramp },
        };
        if (flipbook) { pm.AnimSpeedMin = 1f; pm.AnimSpeedMax = 1f; }
        cfg?.Invoke(pm);
        var mat = new CanvasItemMaterial
        {
            BlendMode = additive ? CanvasItemMaterial.BlendModeEnum.Add : CanvasItemMaterial.BlendModeEnum.Mix,
            LightMode = CanvasItemMaterial.LightModeEnum.Unshaded,
        };
        if (flipbook)
        {
            mat.ParticlesAnimation = true;
            mat.ParticlesAnimHFrames = 4;
            mat.ParticlesAnimVFrames = 4;
            mat.ParticlesAnimLoop = false;
        }
        var p = new GpuParticles2D
        {
            Amount = Math.Max(1, amount),
            Lifetime = lifetime,
            OneShot = oneShot,
            Explosiveness = explosiveness,
            Emitting = false,
            LocalCoords = local,
            Texture = tex,
            ProcessMaterial = pm,
            Material = mat,
            VisibilityRect = new Rect2(-3000, -3000, 6000, 6000),
            FixedFps = 0,
            Interpolate = false,
            LightMask = 0,
        };
        return p;
    }
}
