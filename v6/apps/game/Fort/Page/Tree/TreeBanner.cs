using Godot;
using Misfits.Game.Kit;
using Misfits.Game.Pictures;
using Misfits.Views;

namespace Misfits.Game.Fort.Page.Tree;

/// <summary>The company's own banner in the middle of the tree, from which everything starts: drawn in white and dyed here (point 4373).</summary>
internal sealed partial class TreeBanner : ColorRect
{
    private const float WideForHigh = 1541f / 904, Usual = 100;
    private static readonly Vector2 Emblem = new(.5f, .6f);
    public static readonly Vector2 Whole = new(212, 212 / WideForHigh);

    private readonly (string Name, Picture Picture)[] _from;
    private readonly ShaderMaterial _look;

    public TreeBanner(KitTools kit, FlagView flag)
    {
        _from = [("drawn", kit.Pictures.Show("flag/tree-banner", .3f)), ("pattern", kit.Pictures.Show($"flag/patterns/{flag.Pattern}-flying", .3f)), ("emblem", kit.Pictures.Show($"flag/emblems/{flag.Emblem}", .3f))];
        (Size, MouseFilter) = (Whole, MouseFilterEnum.Ignore);
        Material = _look = new() { Shader = GD.Load<Shader>("res://Fort/shaders/tree-banner.gdshader") };
        _look.SetShaderParameter("cloth", new Color(flag.Cloth));
        _look.SetShaderParameter("second", new Color(flag.Second));
        _look.SetShaderParameter("emblem_colour", new Color(flag.EmblemColour));
        _look.SetShaderParameter("emblem_box", Emblem * flag.Size / Usual);
        _look.SetShaderParameter("emblem_wide", (float)_from[2].Picture.Size.X / _from[2].Picture.Size.Y);
        _look.SetShaderParameter("wide", WideForHigh);
        foreach ((_, Picture picture) in _from) picture.Changed += Dress;
        Dress();
    }

    public override void _ExitTree()
    {
        foreach ((_, Picture picture) in _from)
        {
            picture.Changed -= Dress;
            picture.Dispose();
        }
    }

    private void Dress()
    {
        Visible = _from.All(one => one.Picture.Texture is not null);
        foreach ((string name, Picture picture) in _from) _look.SetShaderParameter(name, picture.Texture!);
    }
}
