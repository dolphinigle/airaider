using Godot;

namespace Misfits.Game.Fort;

/// <summary>Soft round lights: under the lamps, round lit windows.</summary>
internal sealed partial class Lights : Node2D
{
    private readonly IReadOnlyList<FortLight> _lights;
    private readonly float _strength;

    public Lights(IReadOnlyList<FortLight> lights, float strength)
    {
        (_lights, _strength) = (lights, strength);
        Material = new ShaderMaterial { Shader = GD.Load<Shader>("res://Fort/shaders/light.gdshader") };
    }

    public override void _Draw()
    {
        foreach (FortLight light in _lights)
            DrawRect(new(light.At - new Vector2(light.Wide, light.Wide), new Vector2(light.Wide, light.Wide) * 2), Colors.White with { A = _strength });
    }
}
