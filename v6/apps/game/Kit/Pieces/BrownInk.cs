using Godot;

namespace Misfits.Game.Kit.Pieces;

/// <summary>What is in it is printed in brown ink, whatever its colours; they come back when somebody looks at it.</summary>
public sealed partial class BrownInk : CanvasGroup
{
    private const float Returns = .18f;
    private readonly ShaderMaterial _ink = new() { Shader = GD.Load<Shader>("res://Kit/Pieces/brown_ink.gdshader") };
    private Tween? _turning;

    public BrownInk(Control what)
    {
        Material = _ink;
        AddChild(what);
    }

    public bool HasColours
    {
        get;
        set
        {
            if (field == value) return;
            field = value;
            _turning?.Kill();
            if (!IsInsideTree()) _ink.SetShaderParameter("colours", value ? 1f : 0f);
            else (_turning = CreateTween()).TweenProperty(_ink, "shader_parameter/colours", value ? 1f : 0f, Returns);
        }
    }
}
