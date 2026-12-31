using Godot;

namespace Misfits.Game.Measure;

/// <summary>Question 12, with plain bits in place of the effects, which aren't built yet: does so much at once cost a frame?</summary>
internal sealed class FightMeasures(Measuring at)
{
    public async Task All()
    {
        foreach (var (bursts, bits, lights) in new[] { (12, 2_000, 8), (24, 8_000, 16) })
        {
            var stage = new Node2D();
            at.AddChild(stage);
            var back = new ColorRect { Size = new Vector2(1920, 1080), Color = new Color(0.4f, 0.35f, 0.3f) };
            stage.AddChild(back);
            for (var i = 0; i < bursts; i++)
                stage.AddChild(Burst(bits / bursts, new Vector2(200 + i * 1500 / bursts, 600)));
            for (var i = 0; i < lights; i++)
                stage.AddChild(new PointLight2D { Texture = Glow(), Position = new Vector2(100 + i * 1700 / lights, 500), TextureScale = 3 });
            await at.Wait(0.7);
            at.Frames.Take();
            await at.Wait(2);
            at.Say($"12 {bursts} bursts, {bits} bits, {lights} lights: {at.Frames.Take()}");
            stage.QueueFree();
        }
    }

    private static GpuParticles2D Burst(int bits, Vector2 where) => new()
    {
        Amount = bits,
        Lifetime = 0.8,
        Position = where,
        Texture = Glow(),
        ProcessMaterial = new ParticleProcessMaterial { Spread = 180, InitialVelocityMin = 100, InitialVelocityMax = 500, ScaleMin = 0.05f, ScaleMax = 0.3f },
    };

    private static GradientTexture2D Glow() => new()
    {
        Width = 128,
        Height = 128,
        Fill = GradientTexture2D.FillEnum.Radial,
        FillFrom = new Vector2(0.5f, 0.5f),
        FillTo = new Vector2(1, 0.5f),
        Gradient = new Gradient { Colors = [Colors.White, Colors.Transparent] },
    };
}
