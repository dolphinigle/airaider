using Godot;
using Misfits.Game.Battle;
using Misfits.Game.Effects;

namespace Misfits.Game.Playback;

/// <summary>Dread Fog: soft banks roll low over the floor, most of them behind everybody and a thin one about their feet; the room is colder and darker towards its edges (D-1103 point 4350).</summary>
internal static class DreadFog
{
    private static readonly Shader Rolls = GD.Load<Shader>("res://Playback/fog.gdshader"), Chills = GD.Load<Shader>("res://Playback/chill.gdshader");
    private const float Beyond = 60;

    public static void Over(BattleStage stage)
    {
        // The last one added lies farthest back.
        stage.AddBehind(Bank(high: 210, down: 36, thick: .62f, speed: -.014f, seed: .37f));
        stage.AddBehind(Bank(high: 330, down: 4, thick: .5f, speed: .009f, seed: .81f));
        stage.AddBehind(new ColorRect { Size = new(BattleStage.Wide, BattleStage.High), Material = new ShaderMaterial { Shader = Chills }, MouseFilter = Control.MouseFilterEnum.Ignore });
        stage.AddBefore(Bank(high: 92, down: 62, thick: .46f, speed: .019f, seed: .13f));
    }

    /// <param name="high">How high it reaches.</param>
    /// <param name="down">How far its lower edge lies under the line on which they stand.</param>
    private static ColorRect Bank(float high, float down, float thick, float speed, float seed)
    {
        ShaderMaterial look = new() { Shader = Rolls };
        foreach ((string name, Variant value) in new (string, Variant)[] { ("noise", Shapes.Noise), ("thick", thick), ("speed", speed), ("seed", seed), ("large", new Vector2(1.5f, high / 620)) }) look.SetShaderParameter(name, value);
        return new() { Position = new(-Beyond, BattleStage.Floor + down - high), Size = new(BattleStage.Wide + 2 * Beyond, high), Material = look, MouseFilter = Control.MouseFilterEnum.Ignore };
    }
}
