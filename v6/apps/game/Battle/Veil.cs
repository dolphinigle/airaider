using Godot;

namespace Misfits.Game.Battle;

/// <summary>In which colours everything behind it is seen.</summary>
internal sealed record VeilLook(Color Dark, Color Middle, Color Light, Color Edge, Vector3 Steps)
{
    /// <summary>The killing blow: black and red, only the lightest edges white (picture midquest-4).</summary>
    public static readonly VeilLook Kills = new(new("#050102"), new("#c4101a"), new("#fff0e8"), new(0, 0, 0, .6f), new(.1f, .24f, 1.05f));
    /// <summary>One of ours falls: cold and grey, the sides red (picture midquest-8).</summary>
    public static readonly VeilLook Falls = new(new("#0b1018"), new("#5d6c86"), new("#dfe7f2"), new(.42f, .02f, .04f, .9f), new(0, .45f, .95f));
    /// <summary>It is night but for who appears or strikes (pictures midquest-3 and 6).</summary>
    public static readonly VeilLook Night = new(new("#04040c"), new("#1d2036"), new("#6a7392"), new(0, 0, 0, .5f), new(0, .5f, 1));
}

/// <summary>It lies over the stage and under those it is about.</summary>
internal sealed partial class Veil : Node2D
{
    private static readonly Shader Shader_ = GD.Load<Shader>("res://Battle/veil.gdshader");
    private readonly ShaderMaterial _look = new() { Shader = Shader_ };
    private static readonly ImageTexture White = ImageTexture.CreateFromImage(Image.CreateFromData(1, 1, false, Image.Format.Rgba8, [255, 255, 255, 255]));

    public Veil()
    {
        (Material, Visible) = (_look, false);
        // What is drawn until now is what it sees.
        AddChild(new BackBufferCopy { CopyMode = BackBufferCopy.CopyModeEnum.Viewport, ShowBehindParent = true });
    }

    public VeilLook Look
    {
        set
        {
            _look.SetShaderParameter("dark", value.Dark);
            _look.SetShaderParameter("middle", value.Middle);
            _look.SetShaderParameter("light", value.Light);
            _look.SetShaderParameter("edge", value.Edge);
            _look.SetShaderParameter("steps", value.Steps);
        }
    }

    /// <summary>0: nothing of it is seen.</summary>
    public float In
    {
        set
        {
            Visible = value > 0;
            _look.SetShaderParameter("strength", value);
        }
    }

    public override void _Draw() => DrawTextureRect(White, new(0, 0, BattleStage.Wide, BattleStage.High), false);
}
